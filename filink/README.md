# filink

Temporary link shortener and private file sharing at `yourdomain.com/filink/`. Links and files expire after 1, 3, 7, 14 (default) or 30 days.

**Stack:** GitHub Pages + Supabase Free + GitHub Actions.

## Usage

- Login: `/filink/`
- Dashboard: `/filink/dashboard.html`
- Short link: `/filink/abc`

## How it works

- Single user, created manually. Public sign-up is disabled.
- `/filink/abc` hits the root `404.html`, which redirects to `r.html`. That page looks up the code and redirects to the destination.
- Uploads go to a private bucket. Their signed URL is stored as a short link.
- A daily GitHub Action runs `filink/cleanup.mjs` to delete expired items.

## Keys

- `filink/config.js`: Project URL and publishable key (public).
- GitHub Secrets: `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`. Never commit the secret key.