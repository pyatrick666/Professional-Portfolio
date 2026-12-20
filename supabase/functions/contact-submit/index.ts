import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Keep the public endpoint limited to the portfolio's known origins. The
// single-origin variable remains supported for existing deployments.
const configuredOrigins = [
  ...(Deno.env.get("PORTFOLIO_ALLOWED_ORIGINS") ?? "").split(","),
  Deno.env.get("PORTFOLIO_ALLOWED_ORIGIN") ?? "",
];
const allowedOrigins = new Set([
  "https://pratikpoudel.info.np",
  "https://www.pratikpoudel.info.np",
  "https://pyatrick666.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...configuredOrigins,
].map((value) => value.trim()).filter(Boolean));

function corsHeadersFor(origin: string | null) {
  const allowedOrigin = origin && allowedOrigins.has(origin)
    ? origin
    : "https://pratikpoudel.info.np";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}
const json = (body: Record<string, unknown>, status = 200, origin: string | null = null) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), "Content-Type": "application/json" },
  });

async function hashIp(ip: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("origin");
  const corsHeaders = corsHeadersFor(origin);

  if (request.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) {
      return new Response("Origin not allowed.", { status: 403, headers: corsHeaders });
    }
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed." }, 403, origin);

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 12_000) return json({ error: "Message is too large." }, 413, origin);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request body." }, 400, origin);
  }

  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true }, 200, origin);

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const phone = rawPhone || null;
  const organization = typeof body.organization === "string" ? body.organization.trim() : null;
  const opportunity = typeof body.opportunity === "string" ? body.opportunity.trim() : "";

  const validEmail = /^[A-Z0-9.!#$%&'*+/=?^`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(email);
  const validOpportunities = new Set([
    "Full-time / entry-level role",
    "Internship",
    "Freelance / paid project",
    "Team project / collaboration",
    "Other professional opportunity",
  ]);

  if (name.length < 2 || name.length > 100) return json({ error: "Enter a name between 2 and 100 characters." }, 400, origin);
  if (email.length > 254 || !validEmail) return json({ error: "Enter a valid email address." }, 400, origin);
  if (phone && !/^\+977\d{10}$/.test(phone)) return json({ error: "Enter exactly 10 mobile digits after the +977 country code." }, 400, origin);
  if (message.length < 10 || message.length > 5000) return json({ error: "Message must be between 10 and 5,000 characters." }, 400, origin);
  if (!validOpportunities.has(opportunity)) return json({ error: "Choose a valid opportunity type." }, 400, origin);
  if ((organization?.length ?? 0) > 120) {
    return json({ error: "The company / team field is too long." }, 400, origin);
  }

  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "Contact service is not configured." }, 503, origin);

  const ipHash = await hashIp(forwarded, serviceKey);
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: allowed, error: limitError } = await supabase.rpc("consume_contact_rate_limit", { p_ip_hash: ipHash });
  if (limitError) return json({ error: "Contact service is temporarily unavailable." }, 503, origin);
  if (!allowed) return json({ error: "Too many messages. Please try again in 10 minutes." }, 429, origin);

  const { error } = await supabase.from("contact_messages").insert({ name, email, phone, organization, opportunity, message });
  if (error) return json({ error: "Unable to send your message right now." }, 500, origin);
  return json({ ok: true }, 200, origin);
});
