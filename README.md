# Golu Gehlot: personal website

Your original site (same design, tabs, slideshow and animations), rebuilt
without Firebase and without anything loaded from outside servers.

## Change the content

- **News, research, education, awards, conferences, publications, links,
  email, which photos to use:** all in **`src/content.js`**. Add a news item
  at the top of `news` whenever something happens; the home page shows the
  four most recent.
- **Page titles and the descriptions Google shows:** in **`src/pages.js`**.
- **Other text on the pages:** in **`src/App.jsx`**.
- **Colours:** `tailwind.config.js` sets both the dark look (the default)
  and the light look visitors get with the sun/moon button. Their choice is
  remembered in their own browser only (`public/theme.js`).
- **Photos:** `public/images/`. Remove location data from new photos before
  adding them (Windows: right-click → Properties → Details →
  *Remove Properties and Personal Information*).

Commit your change and GitHub rebuilds the site within a couple of minutes.

## Page addresses and Google

Each tab is a real page: `…/Website/about/`, `…/Website/expertise/`,
`…/Website/publications/`, `…/Website/contact/`. Old links like
`…/Website/#/about` still work and move to the new address. The build also
makes:

- a **sitemap** (`…/Website/sitemap.xml`) to submit in Google Search Console;
- a **404 page** for addresses that don't exist;
- **schema.org data** (who you are, your affiliation, Scholar/ORCID/LinkedIn
  links, your publications) that search engines read. It is plain data, not
  a script.

If the site ever moves to your own domain, change `SITE_URL` in
`src/pages.js`; every address, preview card and the sitemap follow, and a
`robots.txt` is added (it only works at the root of a domain).

## Publish on GitHub Pages

1. Upload **everything in this folder**, including the `.github` folder, to
   your repo (replacing the old files). Don't upload `node_modules` or `dist`.
   Make sure the old `.env.txt` is deleted from the repo.
2. In the repo open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Open the **Actions** tab and wait for "Publish website" to go green.

## What changed from the old version, and why

| Old site | Now | Why it matters |
| --- | --- | --- |
| Firebase database, API key in `.env.txt` | Content in `src/content.js`, no keys at all | Nothing for an attacker to reach or misuse. |
| Tailwind loaded as a script from `cdn.tailwindcss.com` | Tailwind built into the site's own CSS | An outside server could no longer run code on your page. |
| Inter font from Google Fonts | Font files stored in the site | Visitors aren't tracked by outside servers. |
| Missing photos replaced by images from `placehold.co` | Missing photos are simply hidden | No outside image requests. |
| Photos up to 5 MB, with camera model and date inside | Under 650 KB each, all hidden data removed | Faster loading and less personal data. |
| Image paths like `/images/...` | Paths that work at any GitHub Pages address | Photos don't break under `/Website/`. |
| Contact form said "Message sent!" but sent nothing | Opens the visitor's email app with the message ready (needs your email in `content.js`; until then it shows a LinkedIn button) | Messages actually reach you. |
| Deployed with the `gh-pages` package from your computer | GitHub Actions with minimum permissions | No tokens stored anywhere. |

Also added:

- **Secret check** (`scripts/check-secrets.mjs`): runs before every build and
  stops it if a key, token, password or `.env` file appears in the project.
- **Content Security Policy** (in `vite.config.js`): browsers will only run
  scripts and load fonts/images from your own site.
- **`.gitignore`** blocks `.env`, `.env.txt` and key files.
- **`npm audit`** on every build and **Dependabot** weekly security updates.
- Removed unused code and packages: Firebase, three.js, `gh-pages`, the old
  `App.js` / `App - Copy.js` copies.

## Things only you can do on your GitHub account

- Turn on **two-factor authentication** (Settings → Password and
  authentication).
- In the repo, keep **Secret scanning** and **Push protection** on
  (Settings → Advanced Security, sometimes called *Code security*).
- Merge Dependabot's pull requests when they appear.

## Run it on your own computer (optional)

Needs Node.js 22 or newer.

```bash
npm install
npm run dev            # preview at http://localhost:5173/Website/
npm run check-secrets  # scan the project for keys
npm run build          # build the site into dist/
```
