// ─────────────────────────────────────────────────────────────
// The lists that used to come from Firebase now live here.
// Edit this file, commit, and GitHub rebuilds the site for you.
//
// Never put passwords, API keys or tokens in this file (or any
// file in this project). Everything here is public.
// ─────────────────────────────────────────────────────────────

// Your email is split in two so spam bots can't read it from the page.
// Example: for golu@example.com write user: 'golu', domain: 'example.com'.
// When both are filled in, the Contact form opens the visitor's email app
// with their message ready to send to you. Leave empty to hide the form.
export const email = {
  user: 'golugehlot',
  domain: 'iisc.ac.in',
};

// Social links shown on the About page and in the footer.
// Leave one empty ('') to hide its icon. Only https:// links are used.
export const links = {
  github: 'https://github.com/ChronoShindou07',
  linkedin: 'https://www.linkedin.com/in/golu-gehlot-a16b70216/',
  discord: 'https://discord.gg/zADYUgB5', // invite links can expire: check it still opens
  webnovel: 'https://www.webnovel.com/profile/4320276697',
  // This is your Superprof dashboard, which only you can open. Replace it with
  // your public ad's address (open your ad as a visitor would and copy the URL).
  superprof: 'https://www.superprof.co.in/dashboard.html/my-listings/10380797',
};

// Home page slideshow (full-screen background), in order. Files live in public/images/.
// "focus" says which part of the photo to keep in view when the screen crops it:
// 'x% y%', where '0% 0%' is the top-left corner and '50% 50%' the centre.
// Remove location data from new photos before adding them.
export const slideshowPhotos = [
  { file: 'iumrs-ica-2026-award.jpg', focus: '62% 45%' },  // IUMRS-ICA 2026 award: keeps you and the banner
  { file: 'taiwan-museum.jpg', focus: '53% 38%' },         // museum in Taiwan (brown T-shirt)
  { file: 'iisc-main-building.jpg', focus: '50% 62%' },    // IISc main building at night: keeps the tower
];

// Photo beside your bio on the About page and in "A Little About Me" on the home page
export const aboutPhoto = 'taiwan-museum.jpg';

// About page → Lab Affiliation photo ('' to hide it)
export const labGroupPhoto = 'lab-group.jpg';

// About page → Qualifications
export const qualifications = [
  'PhD, Materials Science, Indian Institute of Science (IISc), Bangalore (2024 – present)',
  'B.Tech, Metallurgical and Materials Engineering, MANIT Bhopal (2020 – 2024)',
];

// About page → Awards & Recognition
export const awards = [
  'Outstanding Poster Presentation Award, IUMRS-ICA 2026, Tainan, Taiwan',
];

// About page → Conferences & Workshops
export const conferences = [
  'IUMRS-ICA 2026, Tainan, Taiwan: poster, "Tailoring Strength–Ductility Balance in a novel Al–Mg–Mn–Sc–Zr Alloy through Multi-Route Rolling"',
  'EMSI 2026, Kolkata: poster, "Tailoring Strength–Ductility Balance in a novel Al–Mg–Mn–Sc–Zr Alloy through Multi-Route Rolling"',
];

// Publications page, and "Selected Publications" on the About page.
// Every field except title is optional; leave out what you don't have.
// Fields: title, authors, journal, volume, number, pages, article, year, status,
//         link (https://...), doi (e.g. 10.1016/j.jallcom.2026.000000),
//         abstract, keywords: ['...', '...']
export const publications = [
  {
    title: 'Effect of processing route on the strength and ductility of an Al–Mg–Mn–Sc–Zr alloy',
    authors: 'Golu Gehlot, Rajiv Panda, Ankur Chauhan',
    journal: 'Journal of Alloys and Compounds',
    article: '193395',
    year: 2026,
    doi: '10.1016/j.jallcom.2026.193395',
    link: 'https://doi.org/10.1016/j.jallcom.2026.193395',
    keywords: ['Al–Mg–Mn–Sc–Zr alloy', 'Processing route', 'Strength–ductility'],
  },
];
