# Security policy

This repository is intentionally public because the portfolio is published with GitHub Pages. The source code is public; credentials and privileged data must never be.

## Secrets and environment variables

- Never commit `.env`, `.env.local`, production environment files, access tokens, passwords, private keys, certificates, or service-role credentials.
- Keep local environment files out of Git. The repository's `.gitignore` excludes `.env*` files while allowing the safe `.env.example` template.
- Only put browser-safe configuration in variables prefixed with `NEXT_PUBLIC_`. These values are embedded in the public website and are visible to every visitor.
- The Supabase project URL and publishable/anon key are designed for browser use. They are not privileged secrets; protect the data with correctly configured Row Level Security (RLS), restrictive policies, and server-side validation.
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, database passwords, private API keys, signing secrets, or admin credentials in frontend code, static build output, logs, or repository files.
- Store Supabase Edge Function secrets in the Supabase project's Edge Function secrets configuration. Read them at runtime with `Deno.env.get(...)`.
- Store GitHub Actions-only credentials in **Repository Settings → Secrets and variables → Actions**. Reference them as `${{ secrets.SECRET_NAME }}`; never print them in workflow logs.

## GitHub Actions and repository access

- Keep the Pages deployment workflow limited to the permissions it needs. Prefer a job-level `permissions` block with only `contents: read`, `pages: write`, and `id-token: write` where required by the Pages deployment actions.
- Use GitHub's automatically provided `GITHUB_TOKEN`; do not create or store a personal access token for routine Pages deployment unless a documented requirement makes it necessary.
- Do not expose secrets to workflows triggered by untrusted fork pull requests. Avoid privileged `pull_request_target` workflows that check out and execute contributor code.
- Keep repository write access limited to trusted collaborators. Use read-only access for anyone who only needs to inspect the source.
- Review GitHub Actions permissions and repository security settings periodically.

## If a credential is exposed

1. Revoke or rotate it immediately at the provider. Deleting the file or commit is not enough.
2. Check provider audit logs and usage for unexpected activity.
3. Remove the exposed value from the repository and its history where appropriate, then redeploy.
4. Replace it only in the correct secret store and verify the application still works.

Report suspected vulnerabilities privately to the repository owner rather than opening a public issue containing sensitive details.
