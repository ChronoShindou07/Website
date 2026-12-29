import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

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

export default defineConfig({
  plugins: [react(), contentSecurityPolicy()],
  // Relative paths, so the site works at any GitHub Pages address
  // (username.github.io/Website/ or a renamed repo) without changes.
  base: './',
  build: {
    // Keep every asset as a real file (no inline data: URLs), which lets the
    // security policy above stay strict.
    assetsInlineLimit: 0,
    sourcemap: false,
  },
});
