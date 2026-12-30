// ─────────────────────────────────────────────────────────────
// The site's address and its pages. Used by the app (menu, tab titles)
// and by the build (one real page per tab, link previews, sitemap).
//
// If you ever move the site to your own domain, change SITE_URL to it,
// e.g. 'https://golugehlot.com/', and everything else follows.
// ─────────────────────────────────────────────────────────────

export const SITE_URL = 'https://chronoshindou07.github.io/Website/';

// path: where the page lives under SITE_URL ('' is the home page)
// title: browser tab and search-result title
// description: the line Google and link previews show under the title
export const PAGES = {
  home: {
    path: '',
    title: 'Golu Gehlot | Materials Engineering PhD, IISc Bengaluru',
    description: 'Golu Gehlot, Materials Engineering PhD student at IISc Bengaluru, working on the mechanical behaviour of aluminium alloys. Research, publications and contact.',
  },
  about: {
    path: 'about/',
    title: 'About | Golu Gehlot',
    description: 'Current research, education, awards, conferences and activities of Golu Gehlot, Materials Engineering PhD student at IISc Bengaluru.',
  },
  skills: {
    path: 'expertise/',
    title: 'Expertise | Golu Gehlot',
    description: 'Mechanical testing, electron microscopy (SEM, EBSD, TEM, STEM), alloy processing and data-analysis skills of Golu Gehlot, IISc Bengaluru.',
  },
  publications: {
    path: 'publications/',
    title: 'Publications | Golu Gehlot',
    description: 'Journal publications by Golu Gehlot on aluminium alloys, with DOIs and ready-to-copy citations.',
  },
  contact: {
    path: 'contact/',
    title: 'Contact | Golu Gehlot',
    description: 'Get in touch with Golu Gehlot, Materials Engineering PhD student at IISc Bengaluru.',
  },
};

// Shown for any address that doesn't exist (the build saves it as 404.html)
export const NOT_FOUND = {
  title: 'Page not found | Golu Gehlot',
  description: 'There is no page at this address.',
};

// Old links from before each tab had its own page (…/Website/#/about)
export const OLD_HASH_LINKS = {
  '#/about': 'about',
  '#/expertise': 'skills',
  '#/publications': 'publications',
  '#/contact': 'contact',
};
