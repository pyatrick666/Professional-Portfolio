import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigin = Deno.env.get("PORTFOLIO_ALLOWED_ORIGIN") ?? "https://pratikpoudel.info.np";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "content-type, apikey",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
async function hashIp(ip: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(ip));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== allowedOrigin) return json({ error: "Origin not allowed." }, 403);
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > 12_000) return json({ error: "Message is too large." }, 413);
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : null;
  const organization = typeof body.organization === "string" ? body.organization.trim() : null;
  const opportunity = typeof body.opportunity === "string" ? body.opportunity.trim() : null;
  if (name.length < 2 || name.length > 100) return json({ error: "Enter a name between 2 and 100 characters." }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (message.length < 10 || message.length > 5000) return json({ error: "Message must be between 10 and 5,000 characters." }, 400);
  if ((phone?.length ?? 0) > 40 || (organization?.length ?? 0) > 120 || (opportunity?.length ?? 0) > 120) return json({ error: "One of the optional fields is too long." }, 400);
  const forwarded = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "Contact service is not configured." }, 503);
  const ipHash = await hashIp(forwarded, serviceKey);
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: allowed, error: limitError } = await supabase.rpc("consume_contact_rate_limit", { p_ip_hash: ipHash });
  if (limitError) return json({ error: "Contact service is temporarily unavailable." }, 503);
  if (!allowed) return json({ error: "Too many messages. Please try again in 10 minutes." }, 429);
  const { error } = await supabase.from("contact_messages").insert({ name, email, phone, organization, opportunity, message });
  if (error) return json({ error: "Unable to send your message right now." }, 500);
  return json({ ok: true });
});