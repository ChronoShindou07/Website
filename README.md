# Golu Gehlot: personal website

Your original site (same design, tabs, slideshow and animations), rebuilt
without Firebase and without anything loaded from outside servers.

## Change the content

- **Qualifications, awards, conferences, publications, email:** all in
  **`src/content.js`**. (These used to come from Firebase.)
- **Text on the Home, About, Expertise and Contact pages:** in
  **`src/App.jsx`**, the same places as before.
- **Photos:** `public/images/`. The slideshow uses `profile2.jpg` and
  `profile3.jpg`; the About photo is `profile1.jpg`. Remove location data from
  new photos before adding them (Windows: right-click → Properties → Details →
  *Remove Properties and Personal Information*).

Commit your change and GitHub rebuilds the site within a couple of minutes.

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
npm run dev            # preview at http://localhost:5173
npm run check-secrets  # scan the project for keys
npm run build          # build the site into dist/
```
