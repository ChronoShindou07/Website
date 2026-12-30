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
  scholar: 'https://scholar.google.com/citations?hl=en&user=CcaOwu0AAAAJ',
  orcid: 'https://orcid.org/0009-0008-1050-0662',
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

// Home page → Latest News. Add new items at the top; the home page shows the
// four most recent. date: 'YYYY-MM'. page (optional): a tab to link to
// ('about', 'skills', 'publications' or 'contact'), with linkText as the link.
export const news = [
  { date: '2026-12', text: 'Paper published in the Journal of Alloys and Compounds: “Effect of processing route on the strength and ductility of an Al–Mg–Mn–Sc–Zr alloy”.', page: 'publications', linkText: 'See the paper' },
  { date: '2026-12', text: 'Volunteered in hall management at SICE 2026, the Structural Integrity Conference at IISc.' },
  { date: '2026-11', text: 'Won the Outstanding Poster Presentation Award at IUMRS-ICA 2026 in Tainan, Taiwan.', page: 'about', linkText: 'Awards' },
  { date: '2026-10', text: 'Presented a poster on multi-route rolling of an Al–Mg–Mn–Sc–Zr alloy at EMSI 2026 in Kolkata.' },
];

// Your CV (public copy in /public: no phone number, personal email, references
// or unpublished results). Shown as "CV" in the menu and "Download CV" on the
// About page. Leave empty ('') to hide both.
export const cvFile = 'Golu_Gehlot_CV.pdf';

// Photo beside your bio on the About page and in "A Little About Me" on the home page
export const aboutPhoto = 'taiwan-museum.jpg';

// About page → Lab Affiliation photo ('' to hide it)
export const labGroupPhoto = 'lab-group.jpg';

// About page → Current Research. Keep these general: the site is public, so
// leave out results that are not published yet.
export const research = [
  {
    title: 'Dislocation loops in fatigued AA5083',
    text: 'AA5083 is an Al–Mg alloy used in ships and cryogenic tanks. I use transmission electron microscopy to study the dislocation structures, especially the dislocation loops, that form in it during strain-controlled low-cycle fatigue, and what they reveal about how the alloy deforms under repeated loading.',
    tags: ['Low-cycle fatigue', 'TEM', 'Dislocation loops'],
  },
  {
    title: 'Fatigue crack initiation and growth in AA5083',
    text: 'Where do fatigue cracks start, and how do they grow? Using EBSD and fractography on specimens cycled at different strain amplitudes, I follow how short cracks form in the microstructure and how they propagate to failure.',
    tags: ['Crack initiation', 'EBSD', 'Fractography'],
  },
  {
    title: 'High-throughput creep of titanium, with FEM',
    text: 'Titanium can creep slowly even at room temperature. I combine high-throughput creep testing of commercially pure titanium with finite element modelling (FEM) and electron microscopy to understand this behaviour.',
    tags: ['Creep', 'Titanium', 'FEM'],
  },
];

// About page → Education (as on your CV). Shown as a timeline: title, dates,
// place, then optional detail and supervisor lines.
export const qualifications = [
  {
    title: 'PhD in Materials Engineering',
    place: 'Indian Institute of Science (IISc), Bengaluru',
    dates: 'Aug 2024 – present',
    detail: 'CGPA 9.3/10',
    supervisor: 'Dr. Ankur Chauhan',
  },
  {
    title: 'B.Tech in Metallurgical and Materials Engineering',
    place: 'Maulana Azad National Institute of Technology (MANIT), Bhopal',
    dates: 'Jun 2020 – May 2024',
    detail: 'CGPA 9.09/10',
  },
];

// About page → Earlier Research Experience (as on your CV), same layout
export const experience = [
  {
    title: 'B.Tech major project: PZT piezoelectric ceramics',
    place: 'MANIT Bhopal',
    dates: 'Jul 2023 – May 2024',
    detail: 'Made PZT by the powder metallurgy route and characterised it by XRD, FTIR, Raman spectroscopy and mapping, and SEM–EDS.',
    supervisor: 'Dr. C. Sasikumar',
  },
  {
    title: 'Research internship: metallic foams and honeycomb structures',
    place: 'CSIR-AMPRI, Bhopal',
    dates: 'May – Jul 2023',
    detail: 'Compared the compression behaviour of closed- and open-cell metallic foams with honeycomb structures.',
    supervisor: 'Dr. D. P. Mondal',
  },
];

// About page → Awards & Recognition
export const awards = [
  'Outstanding Poster Presentation Award, IUMRS-ICA 2026, Tainan, Taiwan',
  'Student of the Year, 2014',
];

// About page → Conferences & Workshops
export const conferences = [
  'IUMRS-ICA 2026, Tainan, Taiwan (31 Oct – 4 Nov 2026): poster, "Tailoring Strength–Ductility Balance in a Novel Al–Mg–Mn–Sc–Zr Alloy through Multi-Route Rolling"',
  'EMSI 2026, Kolkata, India (2–4 Oct 2026): poster, "Tailoring Strength–Ductility Balance in a Novel Al–Mg–Mn–Sc–Zr Alloy through Multi-Route Rolling"',
];

// About page → Activities & Volunteering (as on your CV)
export const activities = [
  'Contract novelist, WebNovel (Sep 2024 – present): writing two serialised novels',
  'Hall management volunteer, SICE 2026 (Structural Integrity Conference), IISc, 7–10 Dec 2026',
  'Hall management volunteer, EMSI 2025 (Electron Microscopy), IISc, 12–14 Jul 2025',
  'Runner-up, 16th National Football Championship (CP 7-a-side), Dec 2016',
  'Student volunteer (social services), Rotary Club, Dhar, Madhya Pradesh (Jun 2016 – Feb 2018)',
];

// Expertise page: skill groups as on your CV ("icon" picks the picture:
// testing, processing, microscopy, analysis or software)
export const expertise = [
  { name: 'Mechanical Testing', icon: 'testing', skills: ['Tensile', 'Strain-controlled low-cycle fatigue (LCF)', 'In situ corrosion-fatigue LCF', 'Creep', 'Compression'] },
  { name: 'Processing', icon: 'processing', skills: ['Casting and homogenisation', 'Rolling: cold, cross-, cryogenic and hot', 'Heat treatment (T6, ageing)', 'Powder metallurgy'] },
  { name: 'Electron Microscopy', icon: 'microscopy', skills: ['SEM', 'EBSD', 'TEM (g·b and inside–outside contrast analysis)', 'HR-STEM', 'HAADF-STEM', 'EDS', 'FIB lift-out'] },
  { name: 'Other Techniques', icon: 'analysis', skills: ['XRD (phase and texture)', 'FTIR', 'Raman spectroscopy and mapping', 'DSC', 'Finite element modelling (FEM)'] },
  { name: 'Software', icon: 'software', skills: ['Python (machine learning, SHAP)', 'MATLAB', 'OIM Analysis', 'ATEX', 'ImageJ', 'Origin', 'Minitab', "X'Pert HighScore", 'LaTeX', 'Git/GitHub'] },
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
    // "In brief": 1–2 short plain-English sentences for non-specialists (shown on the card)
    summary: 'Tiny scandium–zirconium particles, about 28 nm across, are this aluminium alloy’s main source of strength and barely change during rolling. Cryogenic rolling made the strongest alloy, while hot rolling followed by cryogenic rolling gave the best balance of strength and ductility.',
    // Shown when a visitor presses "Abstract"
    abstract: 'Adding Sc and Zr to Al–Mg–Mn alloys produces stable Al₃(Sc, Zr) nanoprecipitates, but the effects of subsequent rolling on strength and ductility remain unclear. A cast Al–4.71Mg–0.85Mn–1.28Sc–0.56Zr (wt.%) alloy was heat-treated in two steps (HT) and then rolled by four routes: cold rolling (CR), cold cross-rolling (CCR) and cryogenic cross-rolling (CRYOCR), each to ~40% thickness reduction, and hot cross-rolling at 450 °C followed by cryogenic cross-rolling (HR+CRYOCR; ~64% in total). All samples were then annealed at 300 °C. The HT alloy contained coarse primary Al₃(Sc, Zr) particles and coherent ~28 nm L1₂-Al₃(Sc, Zr) nanoprecipitates. These nanoprecipitates remained largely unchanged after rolling and provided the largest strengthening contribution under all conditions via Orowan bypass, as confirmed by dislocation loops around them in post-tensile TEM. Differences in strength between routes therefore arose mainly from the dislocation density retained after annealing. CRYOCR retained more than ten times the dislocation density of the other routes and gave the highest yield strength (~283 MPa), but with lower ductility (~12% elongation). A combined strengthening model reproduced the measured strength ranking. Ductility was controlled mainly by coarse primary particles and casting pores, where damage initiated. Rolling reduced the porosity, except in CRYOCR, and HR+CRYOCR also refined the primary particles, giving the best balance of strength and ductility (~233 MPa, ~19% elongation), although this route also involved the largest total reduction and a hot-working step. Therefore, controlling the retained dislocation density, coarse particles, and pores allows the strength–ductility balance to be tailored.',
    // Optional pictures (files in public/images):
    //   background: fills the paper's panel behind its text box (a wide picture works best)
    //   image: the full figure, opened by the "View figure" button; also used as the
    //          background if no background is given
    background: 'images/jallcom-2026-ebsd-maps-wide.jpg',
    image: 'images/jallcom-2026-ebsd-maps.jpg',
    imageCaption: 'EBSD grain maps after the four rolling routes (CR, CCR, CRYOCR, HR+CRYOCR)',
  },
];
