import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE_URL, PAGES, NOT_FOUND } from './src/pages.js';
import { links, research, publications } from './src/content.js';

// Where the site lives, e.g. /Website/ (from SITE_URL in src/pages.js)
const BASE = new URL(SITE_URL).pathname;

// Content Security Policy: the browser will only load scripts, styles,
// fonts and images from this site itself. Nothing from other servers,
// no inline scripts, no forms, no embedding plugins. If someone ever
// slipped a malicious script into the page, the browser would block it.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests',
].join('; ');

// Added only to the published build (the local dev server needs inline scripts).
function contentSecurityPolicy() {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`
      );
    },
  };
}

// ── Search engines and link previews ─────────────────────────────

const escapeHtml = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Structured data (schema.org): tells Google who the site is about and links
// it to your Scholar, ORCID, LinkedIn and GitHub profiles. It is plain data,
// not a script, so the security policy above is unaffected.
const personData = () => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Golu Gehlot',
  url: SITE_URL,
  image: `${SITE_URL}og-image.jpg`,
  jobTitle: 'PhD student, Materials Engineering',
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Science (IISc), Bengaluru', url: 'https://iisc.ac.in/' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Maulana Azad National Institute of Technology (MANIT), Bhopal' },
  knowsAbout: [...new Set(['Materials engineering', 'Aluminium alloys', 'Electron microscopy', ...research.flatMap((r) => r.tags)])],
  sameAs: [links.scholar, links.orcid, links.linkedin, links.github].filter((url) => /^https:\/\//.test(url || '')),
});

const publicationData = () => ({
  '@context': 'https://schema.org',
  '@graph': publications.map((pub) => ({
    '@type': 'ScholarlyArticle',
    headline: pub.title,
    author: (pub.authors || '').split(',').map((name) => ({ '@type': 'Person', name: name.trim() })).filter((a) => a.name),
    ...(pub.year && { datePublished: String(pub.year) }),
    ...(pub.journal && { isPartOf: { '@type': 'Periodical', name: pub.journal } }),
    ...(pub.doi && { sameAs: `https://doi.org/${pub.doi}` }),
    ...(pub.abstract && { abstract: pub.abstract }),
  })),
});

const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

// The title, description, preview card and address of one page
function pageHead(page, key) {
  const url = SITE_URL + (page.path || '');
  const lines = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:image" content="${SITE_URL}og-image.jpg" />`,
  ];
  if (key === 'notFound') {
    lines.push('<meta name="robots" content="noindex" />');
  } else {
    lines.push(`<link rel="canonical" href="${url}" />`, `<meta property="og:url" content="${url}" />`);
  }
  if (key === 'home' || key === 'about') lines.push(jsonLd(personData()));
  if (key === 'publications' && publications.length) lines.push(jsonLd(publicationData()));
  return `<!-- page-meta:start -->\n    ${lines.join('\n    ')}\n    <!-- page-meta:end -->`;
}

const replaceHead = (html, page, key) =>
  html.replace(/<!-- page-meta:start -->[\s\S]*?<!-- page-meta:end -->|<!-- page-meta -->/, pageHead(page, key));

// Gives every tab a real page (…/Website/about/ and so on) with its own title
// and description, a 404 page, and a sitemap for Google Search Console.
function sitePages() {
  let outDir = 'dist';
  return {
    name: 'site-pages',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    transformIndexHtml(html) {
      // public/theme.js sets light or dark before the page is drawn
      return replaceHead(html, PAGES.home, 'home').replace(
        '<!-- theme-script -->',
        `<script src="${BASE}theme.js"></script>`
      );
    },
    writeBundle() {
      const home = readFileSync(join(outDir, 'index.html'), 'utf8');
      for (const [key, page] of Object.entries(PAGES)) {
        if (!page.path) continue;
        mkdirSync(join(outDir, page.path), { recursive: true });
        writeFileSync(join(outDir, page.path, 'index.html'), replaceHead(home, page, key));
      }
      writeFileSync(join(outDir, '404.html'), replaceHead(home, NOT_FOUND, 'notFound'));

      const urls = Object.values(PAGES).map((page) => `  <url><loc>${SITE_URL}${page.path}</loc></url>`);
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
      );
      // Search engines only read robots.txt at the root of a domain, so it is
      // only worth adding once the site has its own domain.
      if (BASE === '/') {
        writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), contentSecurityPolicy(), sitePages()],
  // The site's folder on the web server (set by SITE_URL in src/pages.js)
  base: BASE,
  build: {
    // Keep every asset as a real file (no inline data: URLs), which lets the
    // security policy above stay strict.
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
