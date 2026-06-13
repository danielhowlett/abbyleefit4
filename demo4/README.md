# abbyleefit — static website

A multi-page static site (HTML + CSS + a little vanilla JS). No build step, no
dependencies — every file is served exactly as-is. This makes it a perfect fit
for **Cloudflare Pages**.

## Structure

```
.
├── index.html            Home
├── services.html         Services
├── programs.html         Programs (Strong Sis, TRX at home)
├── testimonials.html     Success stories
├── about.html            About
├── contact.html          Inquiry form
├── 404.html              Custom not-found page (served automatically)
├── favicon.svg           Site icon
├── robots.txt            Crawler rules
├── sitemap.xml           Sitemap
├── _headers              Cloudflare cache + security headers
├── _redirects            Cloudflare redirect rules
└── assets/
    ├── styles.css        All styling
    ├── site.js           Nav drawer, FAQ, form, scroll reveals
    └── img/              Photography
```

## Deploy to Cloudflare Pages

### Option A — Direct upload (no Git, fastest)
1. Go to **Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets**.
2. Drag this entire folder in (or a zip of it).
3. Name the project (e.g. `abbyleefit`) and click **Deploy**.
4. You get a live URL at `https://<project>.pages.dev`.

### Option B — Connect a Git repo (auto-deploy on push)
1. Push these files to a GitHub/GitLab repo.
2. Cloudflare Dashboard → **Pages → Connect to Git** → pick the repo.
3. Build settings:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`  (the repo root — files are already built)
4. **Save and Deploy.** Every push to the production branch redeploys.

### Option C — Wrangler CLI
```bash
npm install -g wrangler
wrangler pages deploy . --project-name abbyleefit
```

## Custom domain
Pages project → **Custom domains → Set up a domain** → enter your domain and
follow the DNS prompt. If your domain is already on Cloudflare it's one click.

## Before you go live — replace the placeholder domain
The SEO tags, canonical links, `sitemap.xml`, and `robots.txt` use the
placeholder **`https://abbyleefit.pages.dev`**. After you know your final URL,
find-and-replace that string across the project so canonical URLs, Open Graph
images, and the sitemap point at the real domain.

## Notes
- `_headers` caches `/assets/*` for a year (immutable) and keeps HTML fresh, and
  adds baseline security headers.
- `_redirects` normalizes a couple of friendly paths and the retired
  `/index.html#contact` anchor to `/contact.html`.
- The contact form is front-end only. To collect real submissions, wire the
  `<form>` in `contact.html` to a handler — e.g. a Cloudflare Pages Function, a
  form service (Formspree, Basin), or your email/CRM.
