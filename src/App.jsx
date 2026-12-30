import { useState, useEffect, useRef, useCallback } from 'react';

// All lists (qualifications, awards, publications...) now live in content.js.
// No database, no API keys: nothing for anyone to break into.
import { email, links, research, news, cvFile, slideshowPhotos, aboutPhoto, labGroupPhoto, qualifications, experience, awards, conferences, activities, expertise, publications as publicationList } from './content.js';
import { PAGES, NOT_FOUND, OLD_HASH_LINKS } from './pages.js';

// The site's folder on the web server (e.g. /Website/), from SITE_URL in pages.js
const base = import.meta.env.BASE_URL;

// The address of a page, e.g. /Website/about/
const pageUrl = (page) => base + (PAGES[page] ? PAGES[page].path : '');

// For links between the site's own pages: switch page without reloading, but
// let Ctrl/Cmd-click, middle-click etc. open a new tab as usual.
const followLink = (e, go) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  go();
};

// If a photo fails to load, just hide it (no images from outside servers).
const hideBrokenImage = (e) => {
  e.currentTarget.style.visibility = 'hidden';
};

// "Journal, Vol. X, No. Y, pp. Z (2026)." Skips whatever isn't filled in.
const formatCitation = (pub) => {
  const parts = [];
  if (pub.journal) parts.push(pub.journal);
  if (pub.volume) parts.push(`Vol. ${pub.volume}`);
  if (pub.number) parts.push(`No. ${pub.number}`);
  if (pub.pages) parts.push(`pp. ${pub.pages}`);
  if (pub.article) parts.push(`Article ${pub.article}`);
  let text = parts.join(', ');
  if (pub.year) text += ` (${pub.year})`;
  if (pub.status) text += text ? ` (${pub.status})` : pub.status;
  return text ? `${text}.` : '';
};

// Only allow normal https links from content.js.
const safeUrl = (url) => (typeof url === 'string' && /^https:\/\//.test(url) ? url : undefined);

// '2026-11' → 'Nov 2026'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const formatMonth = (date) => {
  const [year, month] = String(date).split('-');
  return MONTHS[Number(month) - 1] ? `${MONTHS[Number(month) - 1]} ${year}` : year;
};

// A publication as a BibTeX entry, for the Cite button
const toBibtex = (pub) => {
  const authors = (pub.authors || '').split(',').map((name) => name.trim()).filter(Boolean);
  const surname = (name) => name.split(/\s+/).pop();
  const given = (name) => name.split(/\s+/).slice(0, -1).join(' ');
  const tex = (text) => String(text).replace(/—/g, '---').replace(/–/g, '--').replace(/&/g, '\\&');
  const key = `${surname(authors[0] || 'paper').toLowerCase().replace(/[^a-z]/g, '')}${pub.year || ''}${((pub.title || '').match(/[A-Za-z]+/) || [''])[0].toLowerCase()}`;
  const fields = [
    ['author', authors.map((name) => (given(name) ? `${surname(name)}, ${given(name)}` : name)).join(' and ')],
    ['title', pub.title && `{${tex(pub.title)}}`],
    ['journal', pub.journal && tex(pub.journal)],
    ['volume', pub.volume],
    ['number', pub.number],
    ['pages', pub.pages ? String(pub.pages).replace(/\s*[–-]+\s*/, '--') : pub.article],
    ['year', pub.year],
    ['doi', pub.doi],
    ['url', pub.doi ? `https://doi.org/${pub.doi}` : safeUrl(pub.link)],
  ].filter(([, value]) => value);
  return `@article{${key},\n${fields.map(([name, value]) => `  ${name} = {${value}}`).join(',\n')}\n}`;
};

// True when the visitor has asked their phone or computer to reduce motion
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(() => Boolean(window.matchMedia && window.matchMedia(REDUCED_MOTION).matches));
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia(REDUCED_MOTION);
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
};

// Importing icons from lucide-react (simulated for Canvas environment)
const Sun = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>
  </svg>
);
const Moon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
);
const Home = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);
const User = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const Briefcase = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/>
  </svg>
);
const Mail = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);
const Github = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" >
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.082-.746.084-.729.084-.729 1.192.086 1.815 1.291 1.815 1.291 1.053 1.814 2.91.086 3.61-.007.104-.67.412-1.291.79-1.729-2.766-.318-5.645-1.379-5.645-6.159 0-1.309.465-2.387 1.235-3.221-.103-.318-.421-1.507.098-3.149 0 0 1.004-.322 3.286 1.267.959-.266 1.983-.399 3.004-.404 1.02.005 2.044.138 3.003.404 2.283-1.587 3.286-1.267 3.286-1.267.522 1.643.205 2.831.098 3.149.77.835 1.234 1.911 1.234 3.221 0 4.795-2.883 5.836-5.65.659.429.369.812 1.103.812 2.221v3.293c0 .319.192.694.801.576C20.562 22.181 24 17.6 24 12 24 5.373 18.627 0 12 0Z"/>
  </svg>
);
const Linkedin = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
  </svg>
);

const Discord = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01"/><path d="M12 12h.01"/><path d="M16 12h.01"/>
  </svg>
);

const WebNovel = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>
  </svg>
);

// Custom Science/Flask Icon (for materials engineer theme)
const Flask = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>
  </svg>
);

// Custom Group/Users Icon for Lab Group
const Users = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

const StarIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const AtomIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>
  </svg>
);

const DownloadIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>
  </svg>
);

// Generic icons for Google Scholar (mortarboard) and ORCID (ID card)
const ScholarIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3z"/><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/>
  </svg>
);
const IdCardIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.6-1.4 1.8-2 3-2s2.4.6 3 2"/><path d="M14 10h5"/><path d="M14 14h4"/>
  </svg>
);

const Superprof = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>
  </svg>
);

// Icons for About section titles
const GraduationCap = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.01 2.983a1 1 0 0 0-.99 0L2.6 9.084a1 1 0 0 0-.019 1.838l8.89 4.444a1 1 0 0 0 1.01 0l8.89-4.444Z"/><path d="M12 19.5v-7.5"/><path d="M6 16.5l-3.5 2"/><path d="M18 16.5l3.5 2"/>
  </svg>
);

const Award = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7"/><path d="M8.21 13.89 7 22l5-3 5 3-1.21-8.11"/>
  </svg>
);

const BookOpen = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);

const Calendar = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>
  </svg>
);

// New icon for Publications section
const FileText = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>
  </svg>
);

// Original icons for Expertise section
const Laptop = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.91 1.45H3.63a1 1 0 0 1-.91-1.45L4 16m16 0a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16Z"/>
  </svg>
);

const Wrench = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);

// Custom Microscope Icon (simple design)
const Microscope = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/><path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"/>
  </svg>
);


// Lazy load components (COMMENTED OUT FOR COMPILATION FIX)
// const About = lazy(() => import('./About'));
// const Skills = lazy(() => import('./Skills'));
// const Publications = lazy(() => import('./Publications'));
// const Contact = lazy(() => import('./Contact'));


// Animated Content Wrapper for entrance animations
const AnimatedContent = ({ children, delay = 0, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation after a short delay, regardless of intersection
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`${className} transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
      }`}
    >
      {children}
    </div>
  );
};


// GG monogram in a hexagon (a crystal-grain shape), matching the browser-tab icon
const LogoMark = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" className="fill-gray-900 stroke-blue-400" strokeWidth="3.5" strokeLinejoin="round" />
    <text x="32" y="40.5" textAnchor="middle" className="fill-blue-300" fontFamily="Inter, Arial, Helvetica, sans-serif" fontWeight="800" fontSize="21" letterSpacing="-0.5">GG</text>
  </svg>
);

// Light / dark switch. Dark is the default; the choice is remembered in this
// browser only (public/theme.js applies it before the page is drawn).
const ThemeToggle = () => {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');

  const toggle = () => {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem('theme', next ? 'light' : 'dark');
    } catch {
      // Storage blocked: the switch still works until the page is closed
    }
  };

  const label = light ? 'Switch to dark mode' : 'Switch to light mode';
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="p-2 -m-2 text-gray-200 hover:text-blue-400 transition duration-300">
      {light ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
    </button>
  );
};

// Navbar Component
const Navbar = ({ setCurrentPage, currentPage }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleNavLinkClick = (pageId) => {
    setCurrentPage(pageId);
    setIsOpen(false);
  };

  return (
    <nav className="fixed w-full z-50 bg-gray-900 bg-opacity-95 shadow-lg px-6 md:px-12 rounded-b-xl">
      <div className="container mx-auto flex justify-between items-center h-[72px]">
        {/* "GG" name on the left */}
        <a href={pageUrl('home')} className="focus:outline-none" onClick={(e) => followLink(e, () => handleNavLinkClick('home'))} aria-label="Home">
          <LogoMark className="w-11 h-11" />
        </a>

        {/* Centered navigation links */}
        <div className="hidden md:flex flex-grow justify-center space-x-8">
          <NavLink icon={<Home className="w-5 h-5 mr-1.5" />} text="Home" pageId="home" active={currentPage === 'home'} onClick={handleNavLinkClick} />
          <NavLink icon={<User className="w-5 h-5 mr-1.5" />} text="About" pageId="about" active={currentPage === 'about'} onClick={handleNavLinkClick} />
          <NavLink icon={<Flask className="w-5 h-5 mr-1.5" />} text="Expertise" pageId="skills" active={currentPage === 'skills'} onClick={handleNavLinkClick} />
          <NavLink icon={<FileText className="w-5 h-5 mr-1.5" />} text="Publications" pageId="publications" active={currentPage === 'publications'} onClick={handleNavLinkClick} />
          <NavLink icon={<Mail className="w-5 h-5 mr-1.5" />} text="Contact" pageId="contact" active={currentPage === 'contact'} onClick={handleNavLinkClick} />
          {cvFile && (
            <a href={`${base}${cvFile}`} target="_blank" rel="noopener noreferrer" className="flex items-center text-gray-200 hover:text-blue-400 transition duration-300 font-semibold border-b-2 border-transparent pb-1">
              <DownloadIcon className="w-5 h-5 mr-1.5" />CV
            </a>
          )}
        </div>

        {/* Light / dark switch on the right (same width as the logo, so the menu stays centred) */}
        <div className="hidden md:flex w-11 justify-end">
          <ThemeToggle />
        </div>

        <div className="md:hidden flex items-center gap-5">
          <ThemeToggle />
          <button onClick={() => setIsOpen(!isOpen)} aria-label={isOpen ? 'Close menu' : 'Open menu'} aria-expanded={isOpen} className="text-gray-200 focus:outline-none">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="md:hidden pb-4 space-y-2 bg-gray-800 rounded-lg">
          <NavLink icon={<Home className="w-5 h-5 mr-1.5" />} text="Home" pageId="home" active={currentPage === 'home'} isMobile={true} onClick={handleNavLinkClick} />
          <NavLink icon={<User className="w-5 h-5 mr-1.5" />} text="About" pageId="about" active={currentPage === 'about'} isMobile={true} onClick={handleNavLinkClick} />
          <NavLink icon={<Flask className="w-5 h-5 mr-1.5" />} text="Expertise" pageId="skills" active={currentPage === 'skills'} isMobile={true} onClick={handleNavLinkClick} />
          <NavLink icon={<FileText className="w-5 h-5 mr-1.5" />} text="Publications" pageId="publications" active={currentPage === 'publications'} isMobile={true} onClick={handleNavLinkClick} />
          <NavLink icon={<Mail className="w-5 h-5 mr-1.5" />} text="Contact" pageId="contact" active={currentPage === 'contact'} isMobile={true} onClick={handleNavLinkClick} />
          {cvFile && (
            <a href={`${base}${cvFile}`} target="_blank" rel="noopener noreferrer" onClick={() => setIsOpen(false)} className="flex items-center text-gray-200 hover:text-blue-400 transition duration-300 font-semibold w-full text-left py-2 px-4 rounded-lg hover:bg-gray-700">
              <DownloadIcon className="w-5 h-5 mr-1.5" />CV
            </a>
          )}
        </div>
      )}
    </nav>
  );
};

// A real link (so Google can follow it) that switches page without reloading
const NavLink = ({ icon, text, pageId, isMobile, onClick, active }) => (
  <a
    href={pageUrl(pageId)}
    aria-current={active ? 'page' : undefined}
    className={`flex items-center transition duration-300 font-semibold focus:outline-none ${active ? 'text-blue-400' : 'text-gray-200 hover:text-blue-400'} ${isMobile ? 'block w-full text-left py-2 px-4 rounded-lg hover:bg-gray-700' : `border-b-2 pb-1 ${active ? 'border-blue-400' : 'border-transparent'}`}`}
    onClick={(e) => followLink(e, () => onClick(pageId))}
  >
    {icon}
    {text}
  </a>
);


// Image Carousel Component for the Hero Section
const ImageCarousel = ({ images, currentIndex, animate = true, onSlideEnd }) => {
  const [imageLoadError, setImageLoadError] = useState(false);

  // A copy of the first photo sits at the end, so the slideshow keeps moving
  // forward from the last photo to the first instead of rewinding through all.
  const slides = images.length > 1 ? [...images, images[0]] : images;

  if (images.length === 0) {
    return (
      <div className="relative w-full h-full bg-gray-900 flex items-center justify-center text-gray-400 font-bold text-2xl">
        {/* No background images provided. */}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Slides Container */}
      <div
        className={`flex h-full ${animate ? 'transition-transform duration-1000 ease-in-out' : ''}`}
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === 'transform' && onSlideEnd) onSlideEnd();
        }}
      >
        {slides.map((image, index) => {
          const isLoopCopy = index >= images.length;
          return (
            <img
              key={index}
              src={image.src}
              alt={isLoopCopy ? '' : `Golu Gehlot, photo ${index + 1}`}
              aria-hidden={isLoopCopy ? 'true' : undefined}
              className="flex-shrink-0 w-full h-full object-cover"
              // Which part of the photo stays in view when the screen crops it (set in content.js)
              style={{ objectPosition: image.focus }}
              onError={(e) => {
                hideBrokenImage(e);
                setImageLoadError(true);
              }}
            />
          );
        })}
      </div>

      {/* Error Message Overlay */}
      {imageLoadError && (
        <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center text-white text-center p-4 z-20">
          <p className="text-xl font-bold mb-2">Some Background Images Failed to Load</p>
          <p className="text-md">
            This might be due to temporary network issues or the image host being unavailable.
            The carousel will continue to try loading the next available images.
          </p>
        </div>
      )}
    </div>
  );
};


// Hero Section (Homepage content only)
const Hero = ({ setCurrentPage }) => {
    // Position in the slideshow: 0 .. n, where n is the copy of the first photo
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [animate, setAnimate] = useState(true); // off only for the invisible jump back to the start
    const autoCycleTimerRef = useRef(null); // Ref to hold the auto-cycle interval ID
    // Visitors who switched on "reduce motion": no automatic sliding, and the
    // arrow buttons change photo instantly instead of sliding.
    const reduceMotion = usePrefersReducedMotion();

    // The slideshow's photos are listed in content.js (slideshowPhotos)
    const heroImages = slideshowPhotos.map((photo) => {
        const p = typeof photo === 'string' ? { file: photo } : photo;
        return { src: `${base}images/${p.file}`, focus: p.focus || '50% 50%' };
    });
    const n = heroImages.length;

    // Newest first (items with the same month keep their order in content.js)
    const latestNews = [...news].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 4);

    const startAutoCycle = useCallback(() => {
        // Clear any existing interval to prevent multiple timers
        if (autoCycleTimerRef.current) {
            clearInterval(autoCycleTimerRef.current);
        }
        if (n < 2 || reduceMotion) return;

        autoCycleTimerRef.current = setInterval(() => {
            // Always move forward; the copy of the first photo comes after the last
            setCurrentImageIndex((prevIndex) => Math.min(prevIndex + 1, n));
        }, 4000); // Auto-cycle every 4 seconds
    }, [n, reduceMotion]); // Recreate if the number of images or the motion setting changes

    // Once the slide onto the copy of the first photo has finished, jump to the
    // real first photo without animation. They look identical, so nobody sees it.
    useEffect(() => {
        if (n > 1 && currentImageIndex === n) {
            const timer = setTimeout(() => {
                setAnimate(false);
                setCurrentImageIndex(0);
            }, 1500); // backup only: normally handleSlideEnd below does this first
            return () => clearTimeout(timer);
        }
    }, [currentImageIndex, n]);

    // Called by the carousel when a slide has fully finished moving
    const handleSlideEnd = () => {
        if (n > 1 && currentImageIndex === n) {
            setAnimate(false);
            setCurrentImageIndex(0);
        }
    };

    // Turn the slide animation back on after the jump has been drawn
    useEffect(() => {
        if (!animate) {
            const frame = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
            return () => cancelAnimationFrame(frame);
        }
    }, [animate]);

    useEffect(() => {
        // Start auto-cycling when component mounts
        startAutoCycle();

        // Cleanup on component unmount
        return () => {
            if (autoCycleTimerRef.current) {
                clearInterval(autoCycleTimerRef.current);
            }
        };
    }, [startAutoCycle]); // Depend on startAutoCycle to re-run effect if it changes

    const handleManualImageChange = (newIndex) => {
        // Clear the auto-cycle timer immediately on manual change
        if (autoCycleTimerRef.current) {
            clearInterval(autoCycleTimerRef.current);
        }
        setCurrentImageIndex(newIndex);
        // Restart the auto-cycle after a short delay
        setTimeout(() => {
            startAutoCycle();
        }, 500); // Give a small delay before auto-cycling resumes
    };

    const goToNextImage = () => {
      if (n < 2 || currentImageIndex >= n) return; // already sliding into the first photo
      handleManualImageChange(currentImageIndex + 1);
    };

    const goToPreviousImage = () => {
      if (n < 2) return;
      if (currentImageIndex === 0 || currentImageIndex === n) {
        // Stand on the copy of the first photo (looks the same), then slide back to the last photo
        setAnimate(false);
        setCurrentImageIndex(n);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          setAnimate(true);
          handleManualImageChange(n - 1);
        }));
        return;
      }
      handleManualImageChange(currentImageIndex - 1);
    };


    return (
        <section id="hero" className="relative w-full min-h-screen bg-gray-950">
            {/* SECTION 1: Main Hero Content, with the photo slideshow as a full-screen background */}
            <div className="relative z-10 min-h-screen flex flex-col justify-end lg:justify-center px-4 pt-[calc(60vh+1rem)] pb-10 lg:pt-0 lg:pb-0 overflow-hidden">
                {/* Image Carousel (full screen on laptops, top of the screen on phones); slides sideways every 4 s */}
                <div className="absolute inset-x-0 top-0 h-[60vh] lg:h-full z-0">
                    <ImageCarousel
                        images={heroImages}
                        currentIndex={currentImageIndex}
                        animate={animate && !reduceMotion}
                        onSlideEnd={handleSlideEnd}
                    />
                    {/* Wavy bottom edge of the photo frame: a see-through wave behind a solid
                        one, in the page's background colour (follows light/dark mode) */}
                    <svg
                        className="absolute left-0 -bottom-px w-full h-14 sm:h-20 lg:h-32 pointer-events-none"
                        viewBox="0 0 1440 120"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path className="fill-gray-950" fillOpacity="0.45" d="M0,46 C220,92 430,104 650,74 C870,44 1060,18 1260,34 C1350,41 1410,54 1440,62 L1440,120 L0,120 Z" />
                        <path className="fill-gray-950" d="M0,84 C170,52 350,40 560,62 C770,84 950,110 1150,92 C1290,79 1380,66 1440,62 L1440,120 L0,120 Z" />
                    </svg>
                </div>

                {/* Navigation Buttons (over the photo, clear of the text box on phones) */}
                <div className="absolute left-0 top-0 h-[52vh] lg:h-full flex items-center z-20 px-4">
                    <button
                        onClick={goToPreviousImage}
                        className="bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75 transition duration-300 focus:outline-none"
                        aria-label="Previous image"
                    >
                        &larr;
                    </button>
                </div>
                <div className="absolute right-0 top-0 h-[52vh] lg:h-full flex items-center z-20 px-4">
                    <button
                        onClick={goToNextImage}
                        className="bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-75 transition duration-300 focus:outline-none"
                        aria-label="Next image"
                    >
                        &rarr;
                    </button>
                </div>

                {/* Main Hero Content: large centred box over the photos (original design) */}
                <AnimatedContent delay={0} className="w-full relative z-10">
                    <div className="bg-gray-800 bg-opacity-80 p-6 md:p-12 rounded-xl max-w-5xl mx-auto shadow-2xl backdrop-blur-sm text-gray-50 text-center border border-gray-700">
                        <AnimatedContent delay={100}>
                            <p className="text-lg text-blue-300 font-semibold mb-2 font-inter">Materials Engineering PhD student</p>
                        </AnimatedContent>
                        <AnimatedContent delay={200}>
                            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4 font-inter text-gray-50">
                                Innovating at the <span className="text-blue-200">Atomic Scale</span>
                            </h1>
                        </AnimatedContent>
                        <AnimatedContent delay={300}>
                            <p className="text-lg md:text-2xl mb-8 font-inter text-gray-200">
                                I am <span className="font-semibold text-gray-50">Golu Gehlot</span>, passionate about developing and characterizing advanced materials for a sustainable future.
                            </p>
                        </AnimatedContent>
                        <AnimatedContent delay={400}>
                            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center">
                                <button
                                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition duration-300 transform hover:scale-105"
                                    onClick={() => setCurrentPage('publications')}
                                >
                                    Explore My Publications
                                </button>
                                <button
                                    className="px-8 py-3 bg-gray-200 text-gray-800 font-bold rounded-full shadow-lg hover:bg-gray-300 transition duration-300 transform hover:scale-105"
                                    onClick={() => setCurrentPage('contact')}
                                >
                                    Connect With Me
                                </button>
                            </div>
                        </AnimatedContent>
                    </div>
                </AnimatedContent>
            </div>

            {/* SECTION 2: Latest News (items in content.js; the four most recent are shown) */}
            {latestNews.length > 0 && (
            <div className="relative z-10 flex items-center justify-center px-4 py-12 md:py-16 bg-gray-950">
                <AnimatedContent delay={0} className="w-full">
                    <div className="p-6 max-w-6xl mx-auto rounded-xl shadow-2xl bg-gray-800 bg-opacity-95 backdrop-blur-md border border-gray-700">
                        <h2 className="text-4xl font-bold text-gray-100 mb-6 font-inter">
                            Latest News
                        </h2>
                        <ul className="divide-y divide-gray-700 font-inter">
                            {latestNews.map((item) => (
                                <li key={`${item.date}-${item.text}`} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:gap-6">
                                    <time dateTime={item.date} className="text-blue-300 font-semibold sm:w-24 shrink-0">
                                        {formatMonth(item.date)}
                                    </time>
                                    <p className="text-gray-200 text-lg">
                                        {item.text}
                                        {PAGES[item.page] && (
                                            <>
                                                {' '}
                                                <a
                                                    href={pageUrl(item.page)}
                                                    onClick={(e) => followLink(e, () => setCurrentPage(item.page))}
                                                    className="text-blue-400 hover:text-blue-300 font-semibold whitespace-nowrap"
                                                >
                                                    {item.linkText || 'Read more'} &rarr;
                                                </a>
                                            </>
                                        )}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </AnimatedContent>
            </div>
            )}

            {/* SECTION 3: Brief Expertise & Research Highlights (on homepage).
                No top padding after the news box: its own bottom padding makes the gap,
                so this section doesn't cover the news box's shadow. */}
            <div className={`relative z-10 flex items-center justify-center px-4 ${latestNews.length > 0 ? 'pt-0' : 'pt-12 md:pt-16'} pb-12 md:pb-16 bg-gray-950`}>
                <AnimatedContent delay={0} className="w-full">
                    <div className="p-6 max-w-6xl mx-auto rounded-xl shadow-2xl bg-gray-800 bg-opacity-95 backdrop-blur-md border border-gray-700">
                        <AnimatedContent delay={100}>
                            <h2 className="text-4xl font-bold text-gray-100 mb-8 font-inter">
                                My Core Focus
                            </h2>
                        </AnimatedContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                            <AnimatedContent delay={200}>
                                <div className="bg-gray-900 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer" onClick={() => setCurrentPage('publications')}>
                                    <h3 className="text-2xl font-bold text-blue-400 mb-3 font-inter flex items-center">
                                        <FileText className="w-6 h-6 mr-2" /> Latest Publications
                                    </h3>
                                    <p className="text-gray-200 mb-4 font-inter">
                                        Discover my contributions to the field through my published research papers and articles.
                                    </p>
                                    <button
                                        className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors duration-200 font-semibold"
                                    >
                                        View All Publications &rarr;
                                    </button>
                                </div>
                            </AnimatedContent>

                            <AnimatedContent delay={300}>
                                <div className="bg-gray-900 p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer" onClick={() => setCurrentPage('skills')}>
                                    <h3 className="text-2xl font-bold text-green-400 mb-3 font-inter flex items-center">
                                        <Flask className="w-6 h-6 mr-2" /> Key Expertise
                                    </h3>
                                    <p className="text-gray-200 mb-4 font-inter">
                                        Skilled in <span className="font-semibold">mechanical testing</span> (tensile, low-cycle and corrosion fatigue, creep), <span className="font-semibold">electron microscopy</span> (SEM, EBSD, TEM, HAADF-STEM, FIB lift-out) and <span className="font-semibold">X-ray diffraction</span>, with <span className="font-semibold">Python and machine learning</span> for data analysis.
                                    </p>
                                    <button
                                        className="inline-flex items-center text-green-400 hover:text-green-300 transition-colors duration-200 font-semibold"
                                    >
                                        See Full Expertise &rarr;
                                    </button>
                                </div>
                            </AnimatedContent>
                        </div>
                    </div>
                </AnimatedContent>
            </div>

            {/* SECTION 4: Brief About Me (on homepage) */}
            <div className="relative z-10 flex items-center justify-center px-4 py-12 md:py-16 bg-gray-950">
                <AnimatedContent delay={0} className="w-full">
                    <div className="p-6 max-w-6xl mx-auto rounded-xl shadow-2xl bg-gray-800 bg-opacity-95 backdrop-blur-md border border-gray-700">
                        <AnimatedContent delay={100}>
                            <h2 className="text-4xl font-bold text-gray-100 mb-8 font-inter">
                                A Little About Me
                            </h2>
                        </AnimatedContent>
                        <div className="flex flex-col md:flex-row items-center md:space-x-8">
                            <AnimatedContent delay={200} className="md:w-1/2 mb-8 md:mb-0">
                                <img
                                    src={`${base}images/${aboutPhoto}`}
                                    alt="Golu Gehlot's profile photo"
                                    className="rounded-lg shadow-md w-full h-auto object-cover"
                                    onError={hideBrokenImage}
                                />
                            </AnimatedContent>
                            <AnimatedContent delay={300} className="md:w-1/2 text-lg text-gray-200 font-inter space-y-3">
                                <p>
                                    Hello! I'm Golu Gehlot, a Materials Engineering PhD student at IISc Bengaluru. I completed my B.Tech in Metallurgical and Materials Engineering at MANIT Bhopal in 2024. My research focuses on the fatigue and deformation behaviour of aluminium alloys for aerospace, marine and space structures.
                                </p>
                                <p>
                                    My expertise lies in areas such as <span className="font-semibold text-indigo-300">low-cycle and corrosion fatigue, deformation mechanisms, fatigue crack initiation and propagation, electron microscopy (TEM, EBSD) and alloy processing</span>.

                                </p>
                                <p>
                                    Beyond the lab, I write serialised novels as a contract author on WebNovel, and I enjoy football, hiking, reading sci-fi and fantasy novels and computer gaming.
                                </p>
                                <button
                                    className="inline-flex items-center text-purple-400 hover:text-purple-300 transition-colors duration-200 font-semibold mt-4"
                                    onClick={() => setCurrentPage('about')}
                                >
                                    Read My Full Bio &rarr;
                                </button>
                            </AnimatedContent>
                        </div>
                    </div>
                </AnimatedContent>
            </div>
        </section>
    );
};


// Education and research experience as a simple timeline (text in content.js)
const Timeline = ({ items }) => (
  <ol className="relative border-l-2 border-gray-700 ml-2 space-y-8 font-inter">
    {items.map((item) => (
      <li key={item.title} className="relative pl-6">
        <span className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-gray-900 border-2 border-blue-400" aria-hidden="true" />
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h4 className="text-lg font-semibold text-gray-100">{item.title}</h4>
          <span className="text-sm text-gray-400 sm:whitespace-nowrap sm:pl-4">{item.dates}</span>
        </div>
        <p className="text-blue-300">{item.place}</p>
        {item.detail && <p className="text-gray-300 mt-1">{item.detail}</p>}
        {item.supervisor && <p className="text-sm text-gray-400 mt-1">Supervisor: {item.supervisor}</p>}
      </li>
    ))}
  </ol>
);

// Current Research cards (text in content.js), shown on the About page
const ResearchCards = ({ className, cardClass = 'bg-gray-900' }) => (
  <div className={className}>
    {research.map((item, i) => (
      <AnimatedContent key={item.title} delay={200 + i * 100}>
        <div className={`${cardClass} p-6 rounded-lg shadow-md h-full flex flex-col`}>
          <h3 className="text-xl font-bold text-blue-300 mb-3 font-inter">{item.title}</h3>
          <p className="text-gray-200 mb-4 font-inter flex-grow">{item.text}</p>
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span key={tag} className="text-xs font-semibold text-blue-200 bg-blue-900 bg-opacity-50 border border-blue-800 rounded-full px-3 py-1">{tag}</span>
            ))}
          </div>
        </div>
      </AnimatedContent>
    ))}
  </div>
);

// About Section
const About = () => {
  // Same shape as the old Firebase document, now read from content.js
  const aboutContent = { qualifications, awards, publications: publicationList, conferences };

  return (
    <section id="about" className="py-20 px-6 bg-gray-900 min-h-screen pt-20">
      <div className="container mx-auto max-w-4xl">
        <AnimatedContent delay={100}>
          <h2 className="text-4xl font-bold text-center text-gray-100 mb-12 font-inter">
            About Me
          </h2>
        </AnimatedContent>
        <div className="flex flex-col md:flex-row items-center md:space-x-12">
          <AnimatedContent delay={200} className="md:w-1/2 mb-8 md:mb-0">
            <img
              src={`${base}images/${aboutPhoto}`}
              alt="About Me"
              className="rounded-xl shadow-lg w-full h-auto transform hover:scale-105 transition-transform duration-500"
              onError={hideBrokenImage}
            />
          </AnimatedContent>
          <AnimatedContent delay={300} className="md:w-1/2 text-lg text-gray-200 space-y-4 font-inter">
            <p>
             Hello! I'm Golu Gehlot, a Materials Engineering PhD student at IISc Bengaluru. I completed my B.Tech in Metallurgical and Materials Engineering at MANIT Bhopal in 2024. My research focuses on the fatigue and deformation behaviour of aluminium alloys for aerospace, marine and space structures.
            </p>
            <p>
             My expertise lies in areas such as <span className="font-semibold text-indigo-300">low-cycle and corrosion fatigue, deformation mechanisms, fatigue crack initiation and propagation, electron microscopy (TEM, EBSD) and alloy processing</span>.
            </p>
            <p>
             Beyond the lab, I write serialised novels as a contract author on WebNovel, and I enjoy football, hiking, reading sci-fi and fantasy novels and computer gaming.
            </p>
            <div className="pt-4 flex space-x-4">
              {safeUrl(links.github) && (<a href={safeUrl(links.github)} aria-label="GitHub" title="GitHub" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Github className="w-8 h-8" />
              </a>)}
              {safeUrl(links.linkedin) && (<a href={safeUrl(links.linkedin)} aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Linkedin className="w-8 h-8" />
              </a>)}
              {safeUrl(links.scholar) && (<a href={safeUrl(links.scholar)} aria-label="Google Scholar" title="Google Scholar" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <ScholarIcon className="w-8 h-8" />
              </a>)}
              {safeUrl(links.orcid) && (<a href={safeUrl(links.orcid)} aria-label="ORCID" title="ORCID" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <IdCardIcon className="w-8 h-8" />
              </a>)}
              {safeUrl(links.discord) && (<a href={safeUrl(links.discord)} aria-label="Discord" title="Discord" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Discord className="w-8 h-8" />
              </a>)}
              {safeUrl(links.webnovel) && (<a href={safeUrl(links.webnovel)} aria-label="WebNovel" title="WebNovel" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
                <WebNovel className="w-8 h-8" />
              </a>)}
              {safeUrl(links.superprof) && (<a href={safeUrl(links.superprof)} aria-label="Superprof" title="Superprof" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
                <Superprof className="w-8 h-8" />
              </a>)}
            </div>
            {cvFile && (
              <a
                href={`${base}${cvFile}`}
                download
                className="inline-flex items-center mt-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition duration-300 transform hover:scale-105"
              >
                <DownloadIcon className="w-5 h-5 mr-2" /> Download CV
              </a>
            )}
          </AnimatedContent>
        </div>

        {/* Current Research Section */}
        <div className="mt-16 pt-8 border-t border-gray-700">
          <AnimatedContent delay={350}>
            <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
              <AtomIcon className="w-7 h-7 mr-3 text-blue-400" /> Current Research
            </h3>
          </AnimatedContent>
          <ResearchCards className="grid grid-cols-1 gap-6 text-left" cardClass="bg-gray-800 border border-gray-700" />
        </div>

        {/* Lab Affiliation Section */}
        <div className="mt-16 pt-8 border-t border-gray-700">
          <AnimatedContent delay={350}>
            <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
              <Users className="w-7 h-7 mr-3 text-blue-400" /> Lab Affiliation
            </h3>
            <p className="text-lg text-gray-200 text-center font-inter">
              I am currently a PhD researcher at the <span className="font-semibold text-blue-300">Extreme Environments Materials Lab</span> at IISc Bengaluru.
              You can learn more about our research and projects here:
            </p>
            <div className="flex justify-center mt-4">
              <a
                href="https://sites.google.com/view/ankurskchauhan"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition duration-300 transform hover:scale-105"
              >
                Visit Our Lab Website <span className="ml-2">↗</span>
              </a>
            </div>
            {labGroupPhoto && (
              <img
                src={`${base}images/${labGroupPhoto}`}
                alt="Group photo of the Extreme Environments Materials Lab, IISc Bengaluru"
                className="mt-8 rounded-xl shadow-lg w-full h-auto border border-gray-700"
                loading="lazy"
                onError={hideBrokenImage}
              />
            )}
          </AnimatedContent>
        </div>


        {/* Education Section */}
        {qualifications.length > 0 && (
          <div className="mt-16 pt-8 border-t border-gray-700">
            <AnimatedContent delay={400}>
              <h3 className="text-3xl font-bold text-gray-100 mb-8 font-inter text-center flex items-center justify-center">
                <GraduationCap className="w-7 h-7 mr-3 text-blue-300" /> Education
              </h3>
              <Timeline items={qualifications} />
            </AnimatedContent>
          </div>
        )}

        {/* Earlier Research Experience Section */}
        {experience.length > 0 && (
          <div className="mt-8 pt-8 border-t border-gray-700">
            <AnimatedContent delay={450}>
              <h3 className="text-3xl font-bold text-gray-100 mb-8 font-inter text-center flex items-center justify-center">
                <Briefcase className="w-7 h-7 mr-3 text-blue-300" /> Earlier Research Experience
              </h3>
              <Timeline items={experience} />
            </AnimatedContent>
          </div>
        )}

        {/* Awards and Recognition Section */}
        {(aboutContent?.awards && aboutContent.awards.length > 0) ? (
          <div className="mt-8 pt-8 border-t border-gray-700">
            <AnimatedContent delay={500}>
              <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
                <Award className="w-7 h-7 mr-3 text-yellow-300" /> Awards & Recognition
              </h3>
              <ul className="list-disc list-inside text-lg text-gray-200 space-y-2 font-inter pl-4">
                {aboutContent.awards.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </AnimatedContent>
          </div>
        ) : null}

        {/* Selected Publications Section (now pulling from aboutContent for consistency, but will be moved to dedicated page) */}
        {(aboutContent?.publications && aboutContent.publications.length > 0) ? (
          <div className="mt-8 pt-8 border-t border-gray-700">
            <AnimatedContent delay={600}>
              <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
                <BookOpen className="w-7 h-7 mr-3 text-purple-300" /> Selected Publications
              </h3>
              <ul className="list-disc list-inside text-lg text-gray-200 space-y-3 font-inter pl-4">
                {aboutContent.publications.map((pub, index) => (
                  <li key={index}>
                    <span className="font-semibold">"{pub.title},"</span> {formatCitation(pub)}
                  </li>
                ))}
              </ul>
            </AnimatedContent>
          </div>
        ) : null}

        {/* Conferences and Workshops Section */}
        {(aboutContent?.conferences && aboutContent.conferences.length > 0) ? (
          <div className="mt-8 pt-8 border-t border-gray-700">
            <AnimatedContent delay={700}>
              <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
                <Calendar className="w-7 h-7 mr-3 text-green-300" /> Conferences & Workshops
              </h3>
              <ul className="list-disc list-inside text-lg text-gray-200 space-y-2 font-inter pl-4">
                {aboutContent.conferences.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </AnimatedContent>
          </div>
        ) : null}

        {/* Activities & Volunteering Section */}
        {activities.length > 0 && (
          <div className="mt-8 pt-8 border-t border-gray-700">
            <AnimatedContent delay={700}>
              <h3 className="text-3xl font-bold text-gray-100 mb-6 font-inter text-center flex items-center justify-center">
                <StarIcon className="w-7 h-7 mr-3 text-yellow-300" /> Activities & Volunteering
              </h3>
              <ul className="list-disc list-inside text-lg text-gray-200 space-y-2 font-inter pl-4">
                {activities.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </AnimatedContent>
          </div>
        )}
      </div>
    </section>
  );
};

// Skills Section (Renamed to Expertise)
const Skills = () => {
  // Skill groups come from content.js (as on your CV)
  const icons = {
    testing: <Wrench className="w-10 h-10 text-yellow-400" />,
    processing: <Flask className="w-10 h-10 text-blue-400" />,
    microscopy: <Microscope className="w-10 h-10 text-green-400" />,
    analysis: <AtomIcon className="w-10 h-10 text-pink-400" />,
    software: <Laptop className="w-10 h-10 text-purple-400" />,
  };
  const categories = expertise.map((group) => ({ ...group, icon: icons[group.icon] || icons.analysis }));

  return (
    <section id="skills" className="py-20 px-6 bg-gray-800 min-h-screen pt-20">
      <div className="container mx-auto max-w-5xl">
        <AnimatedContent delay={100}>
          <h2 className="text-4xl font-bold text-center text-gray-100 mb-12 font-inter">
            My Expertise
          </h2>
        </AnimatedContent>
        <div className="flex flex-wrap justify-center gap-8">
          {categories.map((category, index) => (
            <AnimatedContent key={index} delay={200 + index * 100} className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.334rem)]">
              <div className="h-full bg-gray-900 p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:scale-105 border border-gray-700">
                <div className="flex flex-col items-center mb-6">
                  {/* Circular background for the icon */}
                  <div className="bg-gray-700 p-4 rounded-full mb-4 flex items-center justify-center">
                    {category.icon}
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-100 mt-4 font-inter">{category.name}</h3>
                </div>
                <ul className="space-y-3 text-lg text-gray-200 font-inter">
                  {category.skills.map((skill, skillIndex) => (
                    <li key={skillIndex} className="flex items-start break-words">
                      <span className="mr-2 text-blue-400 flex-shrink-0">•</span>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedContent>
          ))}
        </div>
      </div>
    </section>
  );
};

const pillButton = 'inline-flex items-center px-4 py-1.5 rounded-full border border-gray-600 text-sm font-semibold text-gray-200 hover:border-blue-400 hover:text-blue-400 transition-colors duration-200 font-inter';

// One paper on the Publications page: its picture on one side (pictureLeft
// alternates it), its details merged into the panel beside it, and the
// Abstract / Cite text opening full width underneath.
const PaperCard = ({ pub, pictureLeft }) => {
  const [open, setOpen] = useState(''); // '', 'abstract' or 'cite'
  const [status, setStatus] = useState('');
  const preRef = useRef(null);
  const bibtex = toBibtex(pub);
  const toggle = (panel) => setOpen(open === panel ? '' : panel);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bibtex);
      setStatus('Copied');
      setTimeout(() => setStatus(''), 2000);
    } catch {
      // Clipboard blocked: select the text so the visitor can copy it themselves
      const range = document.createRange();
      range.selectNodeContents(preRef.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus('Selected: press Ctrl+C (or ⌘C) to copy');
    }
  };

  return (
    // Frame: a thin sky-to-amber gradient border that brightens and glows on hover
    <div className={`group relative rounded-2xl p-[2px] shadow-2xl ${pictureLeft ? 'bg-gradient-to-bl' : 'bg-gradient-to-br'} from-blue-400/60 via-gray-700 to-green-400/60 transition-all duration-500 hover:from-blue-400 hover:via-gray-600 hover:to-green-400 hover:shadow-[0_0_48px_-10px_rgb(var(--primary-400)/0.45)] motion-reduce:transition-none`}>
    <article className="relative overflow-hidden rounded-[14px] bg-gray-800 lg:grid lg:grid-cols-12">
      {/* The picture: always shown whole as a square (on top on phones). Its inner
          edge is a faceted "grain boundary" in the panel's colour, so the picture
          and the text merge. */}
      {pub.image && (
        <div className={`relative overflow-hidden aspect-square lg:col-span-5 lg:self-stretch ${pictureLeft ? 'lg:order-first' : 'lg:order-last'}`}>
          <img
            src={`${base}${pub.image}`}
            alt={pub.imageCaption || `Figure from “${pub.title}”`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          {/* Faceted "grain boundary" edge where the picture meets the details: a
              see-through layer behind a solid one, in the panel's colour */}
          <svg
            className="lg:hidden absolute inset-x-0 -bottom-px w-full h-6 pointer-events-none drop-shadow-[0_0_4px_rgb(var(--primary-400)/0.6)]"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className="fill-gray-800" fillOpacity="0.45" d="M0,100 L0,24 L80,44 L150,12 L240,38 L320,16 L400,46 L470,10 L560,34 L640,8 L730,40 L800,18 L890,48 L1000,22 L1000,100 Z" />
            <path className="fill-gray-800" d="M0,100 L0,56 L90,72 L170,46 L260,70 L330,52 L420,78 L500,48 L575,66 L660,42 L750,70 L820,54 L905,76 L1000,58 L1000,100 Z" />
            <path className="stroke-blue-400" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" d="M0,56 L90,72 L170,46 L260,70 L330,52 L420,78 L500,48 L575,66 L660,42 L750,70 L820,54 L905,76 L1000,58" />
          </svg>
          <svg
            className={`hidden lg:block absolute inset-y-0 h-full w-[12%] pointer-events-none drop-shadow-[0_0_4px_rgb(var(--primary-400)/0.6)] ${pictureLeft ? '-right-px -scale-x-100' : '-left-px'}`}
            viewBox="0 0 100 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className="fill-gray-800" fillOpacity="0.45" d="M0,0 L84,0 L64,110 L90,200 L58,300 L80,380 L54,470 L88,560 L66,650 L94,730 L62,830 L82,910 L70,1000 L0,1000 Z" />
            <path className="fill-gray-800" d="M0,0 L56,0 L38,90 L64,170 L32,260 L50,330 L26,420 L58,500 L42,575 L70,660 L36,750 L54,820 L28,905 L48,1000 L0,1000 Z" />
            <path className="stroke-blue-400" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" d="M56,0 L38,90 L64,170 L32,260 L50,330 L26,420 L58,500 L42,575 L70,660 L36,750 L54,820 L28,905 L48,1000" />
          </svg>
          <a
            href={`${base}${pub.image}`}
            target="_blank"
            rel="noopener"
            title={pub.imageCaption || 'View figure'}
            className={`absolute z-10 top-3 right-3 lg:top-auto lg:bottom-4 lg:right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 text-white text-sm font-semibold backdrop-blur-sm hover:bg-black/80 transition-colors duration-200 font-inter`}
          >
            <Microscope className="w-4 h-4" /> View figure
          </a>
        </div>
      )}

      {/* The paper's details, directly on the panel */}
      <div className={`relative px-6 pb-6 pt-2 sm:px-8 sm:pb-8 lg:p-10 lg:flex lg:flex-col lg:justify-center ${pub.image ? 'lg:col-span-7' : 'lg:col-span-12'} ${pictureLeft ? 'lg:order-last' : 'lg:order-first'}`}>
        <h3 className="text-xl md:text-2xl font-semibold text-gray-100 mb-2 font-inter leading-snug">
          {safeUrl(pub.link) ? (
            <a href={safeUrl(pub.link)} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
              {pub.title}
            </a>
          ) : (
            <span className="text-blue-400">{pub.title}</span>
          )}
        </h3>
        <p className="text-gray-300 text-md mb-2 font-inter">
          {pub.authors && <><span className="font-medium">{pub.authors}</span>. </>}{formatCitation(pub)}
        </p>
        {pub.summary && (
          <div className="mt-3 border-l-4 border-blue-400 pl-4">
            <p className="text-sm font-semibold text-blue-300 mb-1 font-inter">In brief</p>
            <p className="text-gray-200 leading-relaxed font-inter">{pub.summary}</p>
          </div>
        )}
        {pub.doi && (
          <p className="text-gray-400 text-sm mt-3 font-inter">
            DOI: <a href={`https://doi.org/${encodeURI(pub.doi)}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">{pub.doi}</a>
          </p>
        )}
        {pub.keywords && pub.keywords.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {pub.keywords.map((keyword, kIndex) => (
              <span key={kIndex} className="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full font-inter">
                {keyword}
              </span>
            ))}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          {pub.abstract && (
            <button type="button" className={pillButton} aria-expanded={open === 'abstract'} onClick={() => toggle('abstract')}>
              <BookOpen className="w-4 h-4 mr-1.5" />
              {open === 'abstract' ? 'Hide abstract' : 'Abstract'}
            </button>
          )}
          <button type="button" className={pillButton} aria-expanded={open === 'cite'} onClick={() => toggle('cite')}>
            <FileText className="w-4 h-4 mr-1.5" />
            {open === 'cite' ? 'Hide citation' : 'Cite'}
          </button>
        </div>
      </div>

      {/* Abstract / citation: full width under the picture and details */}
      {open && (
        <div className="lg:col-span-12 lg:order-last px-6 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
          {open === 'abstract' && (
            <p className="bg-gray-900 border border-gray-700 rounded-lg p-4 text-gray-300 leading-relaxed font-inter">{pub.abstract}</p>
          )}
          {open === 'cite' && (
            <>
              <pre ref={preRef} className="bg-gray-900 border border-gray-700 rounded-lg p-4 text-sm text-gray-200 whitespace-pre-wrap break-words">{bibtex}</pre>
              <div className="mt-2 flex items-center gap-3">
                <button type="button" className={pillButton} onClick={copy}>Copy BibTeX</button>
                <span className="text-sm text-gray-400 font-inter" role="status">{status}</span>
              </div>
            </>
          )}
        </div>
      )}
    </article>
    </div>
  );
};

// Publications Section Component
const Publications = () => {
  // Newest first, then by title (same order the Firebase version used)
  const publications = [...publicationList].sort((a, b) => {
    if ((b.year || 0) !== (a.year || 0)) {
      return (b.year || 0) - (a.year || 0);
    }
    return a.title.localeCompare(b.title);
  });

  if (publications.length === 0) {
    return (
      <section id="publications" className="py-20 px-6 bg-gray-900 min-h-screen pt-20 flex items-center justify-center">
        <div className="text-gray-400 text-xl text-center">Publications will be listed here soon.</div>
      </section>
    );
  }

  return (
    <section id="publications" className="py-20 px-6 bg-gray-900 min-h-screen pt-20">
      <div className="container mx-auto max-w-6xl">
        <AnimatedContent delay={100}>
          <h2 className="text-4xl font-bold text-center text-gray-100 mb-12 font-inter flex items-center justify-center">
            <FileText className="w-9 h-9 mr-3 text-cyan-300" /> My Publications
          </h2>
        </AnimatedContent>
        <div className="space-y-12">
          {publications.map((pub, index) => (
            <AnimatedContent key={index} delay={200 + index * 100}>
              {/* Pictures alternate sides: right for the 1st, 3rd... paper, left for the 2nd, 4th... */}
              <PaperCard pub={pub} pictureLeft={index % 2 === 1} />
            </AnimatedContent>
          ))}
        </div>
      </div>
    </section>
  );
};


// Contact Section
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [statusMessage, setStatusMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // The old form only pretended to send. This one opens the visitor's own
  // email app with the message filled in, so it really reaches you, and the
  // site still needs no server, database or keys.
  const hasEmail = Boolean(email.user && email.domain);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hasEmail) return;
    const address = `${email.user}@${email.domain}`;
    const subject = `Message from ${formData.name} via your website`;
    const body = `${formData.message}\n\n${formData.name}\n${formData.email}`;
    window.location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatusMessage('Your email app should now open with your message ready. Press send there to deliver it.');
  };


  return (
    <section id="contact" className="py-20 px-6 bg-gray-800 min-h-screen pt-20">
      <div className="container mx-auto max-w-3xl">
        <AnimatedContent delay={100}>
          <h2 className="text-4xl font-bold text-center text-gray-100 mb-12 font-inter">
            Get In Touch
          </h2>
        </AnimatedContent>
        <AnimatedContent delay={200} className="w-full">
            <div className="bg-gray-900 p-8 rounded-xl shadow-lg border border-gray-700">
                <p className="text-lg text-gray-200 text-center mb-8 font-inter">
                    Have a question, a collaboration idea, or want to discuss materials science? I'd love to hear from you!
                </p>
                {hasEmail ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-gray-100 font-semibold mb-2 font-inter">Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 bg-gray-700 text-gray-100 border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-200 font-inter"
                            placeholder="Your Name"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-gray-100 font-semibold mb-2 font-inter">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2 bg-gray-700 text-gray-100 border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-200 font-inter"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label htmlFor="message" className="block text-gray-100 font-semibold mb-2 font-inter">Message</label>
                        <textarea
                            id="message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            rows="6"
                            required
                            className="w-full px-4 py-2 bg-gray-700 text-gray-100 border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-200 font-inter"
                            placeholder="Your message..."
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:bg-blue-700 transition duration-300 transform hover:scale-105"
                    >
                        Send Message
                    </button>
                    {statusMessage && (
                        <p className="text-center mt-4 text-md font-semibold text-gray-200 font-inter">
                            {statusMessage}
                        </p>
                    )}
                </form>
                ) : (
                  <div className="text-center">
                    <a
                      href={safeUrl(links.linkedin)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center w-full bg-blue-600 text-white font-bold py-3 px-6 rounded-full shadow-lg hover:bg-blue-700 hover:text-white transition duration-300 transform hover:scale-105"
                    >
                      Message Me on LinkedIn
                    </a>
                  </div>
                )}
            </div>
        </AnimatedContent>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-50 py-8 px-6 text-center rounded-t-xl">
      <div className="container mx-auto">
        <p className="text-lg mb-4 font-inter">
          &copy; {new Date().getFullYear()} Golu Gehlot. All rights reserved.
        </p>
        <div className="flex justify-center space-x-6">
          {safeUrl(links.github) && (<a href={safeUrl(links.github)} aria-label="GitHub" title="GitHub" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
            <Github className="w-7 h-7" />
          </a>)}
          {safeUrl(links.linkedin) && (<a href={safeUrl(links.linkedin)} aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
            <Linkedin className="w-7 h-7" />
          </a>)}
          {safeUrl(links.scholar) && (<a href={safeUrl(links.scholar)} aria-label="Google Scholar" title="Google Scholar" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
            <ScholarIcon className="w-7 h-7" />
          </a>)}
          {safeUrl(links.orcid) && (<a href={safeUrl(links.orcid)} aria-label="ORCID" title="ORCID" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
            <IdCardIcon className="w-7 h-7" />
          </a>)}
          {safeUrl(links.discord) && (<a href={safeUrl(links.discord)} aria-label="Discord" title="Discord" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
            <Discord className="w-7 h-7" />
          </a>)}
          {safeUrl(links.webnovel) && (<a href={safeUrl(links.webnovel)} aria-label="WebNovel" title="WebNovel" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-50 transition-colors">
            <WebNovel className="w-7 h-7" />
          </a>)}
          {safeUrl(links.superprof) && (<a href={safeUrl(links.superprof)} aria-label="Superprof" title="Superprof" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400 transition-colors">
            <Superprof className="w-7 h-7" />
          </a>)}
        </div>
      </div>
    </footer>
  );
};


// Shown for an address that doesn't exist
const NotFound = ({ setCurrentPage }) => (
  <section className="py-20 px-6 bg-gray-900 min-h-screen flex items-center justify-center">
    <div className="max-w-xl text-center font-inter">
      <h1 className="text-4xl font-bold text-gray-100 mb-4">Page not found</h1>
      <p className="text-lg text-gray-300 mb-8">There's no page at this address. It may have moved, or the link has a typo.</p>
      <a
        href={pageUrl('home')}
        onClick={(e) => followLink(e, () => setCurrentPage('home'))}
        className="inline-block px-8 py-3 bg-blue-600 text-white font-bold rounded-full shadow-lg hover:bg-blue-700 transition duration-300"
      >
        Go to the home page
      </a>
    </div>
  </section>
);


// Main App Component

// Each tab is a real page with its own address (…/Website/about/ and so on),
// so it can be linked to and found by Google, and back, forward and refresh work.
// Titles and descriptions are in src/pages.js.
const pageFromAddress = () => {
  const { pathname, hash } = window.location;
  if (OLD_HASH_LINKS[hash]) return OLD_HASH_LINKS[hash];
  if (`${pathname}/` === base) return 'home';
  let rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  rest = rest.replace(/index\.html$/, '').replace(/\/+$/, '');
  if (rest === '') return 'home';
  return Object.keys(PAGES).find((page) => PAGES[page].path.replace(/\/$/, '') === rest) || 'notFound';
};

const App = () => {
  const [currentPage, setPage] = useState(pageFromAddress);

  useEffect(() => {
    // An old link (…/#/about) is moved to the page's new address
    if (OLD_HASH_LINKS[window.location.hash]) {
      window.history.replaceState(null, '', pageUrl(OLD_HASH_LINKS[window.location.hash]));
    }
    // Back / forward buttons
    const syncWithAddress = () => setPage(pageFromAddress());
    window.addEventListener('popstate', syncWithAddress);
    return () => window.removeEventListener('popstate', syncWithAddress);
  }, []);

  // Every page opens at the top, with its own browser-tab title.
  // (On this site the #root box scrolls, not the window, so reset all of them.)
  useEffect(() => {
    document.title = (PAGES[currentPage] || NOT_FOUND).title;
    window.scrollTo(0, 0);
    for (const el of [document.documentElement, document.body, document.getElementById('root')]) {
      if (el) el.scrollTop = 0;
    }
  }, [currentPage]);

  // Used by the menu, links and buttons: show the page and update the address bar
  const setCurrentPage = (page) => {
    const target = PAGES[page] ? page : 'home';
    const url = pageUrl(target);
    if (window.location.pathname !== url || window.location.hash) {
      window.history.pushState(null, '', url);
    }
    setPage(target);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Hero setCurrentPage={setCurrentPage} />;
      case 'about':
        return <About />;
      case 'skills':
        return <Skills />;
      case 'publications':
        return <Publications />;
      case 'contact':
        return <Contact />;
      default:
        return <NotFound setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="font-sans antialiased text-gray-100 bg-gray-950 min-h-screen">
      {/* The old inline <style> block (Google Fonts + full-height rules) now lives in index.css */}
      <Navbar setCurrentPage={setCurrentPage} currentPage={currentPage} />

      <main className="min-h-screen pt-[72px]">
        {renderPage()}
      </main>

      <Footer />
    </div>
  );
};

export default App;
