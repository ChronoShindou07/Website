import colors from 'tailwindcss/colors';
import defaultTheme from 'tailwindcss/defaultTheme';
import plugin from 'tailwindcss/plugin';

// ─── Colour scheme ─────────────────────────────────────────────────────────
// The page code uses Tailwind's colour names (blue, green, purple...). Each
// scheme below decides what those names actually look like, so the whole
// site changes colour from this one place. Pick a scheme with SCHEME.
//   primary   = buttons, links, highlights (the code's "blue", "indigo", "cyan")
//   secondary = second accent (the code's "green", "purple", "pink")
//   highlight = awards and stars (the code's "yellow")
//   gray      = backgrounds, cards and text greys
// darkerButtons: buttons use shade 600 with white text; for light hues use a
// darker shade there so the text stays easy to read.
const SCHEME = process.env.SITE_THEME || 'ocean'; // chosen: Ocean & Amber

const SCHEMES = {
  teal: { gray: colors.slate, primary: colors.teal, secondary: colors.sky, highlight: colors.amber, darkerButtons: true },
  indigo: { gray: colors.slate, primary: colors.indigo, secondary: colors.violet, highlight: colors.amber },
  ocean: { gray: colors.slate, primary: colors.sky, secondary: colors.amber, highlight: colors.amber, darkerButtons: true },
};
const scheme = SCHEMES[SCHEME];

// ─── Dark (default) and light versions ─────────────────────────────────────
// Every colour is a CSS variable, so the visitor's light/dark switch only has
// to change the variables (html[data-theme="light"]); the page code is the same.
const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

const darkAccent = (p) => (scheme.darkerButtons ? { ...p, 600: p[700], 700: p[800] } : p);

// Light mode: pale text shades become deep ones (readable on white), buttons
// keep their colour, and pale tints are used for chip backgrounds.
const lightAccent = (p) => ({
  50: p[950], 100: p[900], 200: p[900], 300: p[800], 400: p[700], 500: p[600],
  600: scheme.darkerButtons ? p[700] : p[600], 700: scheme.darkerButtons ? p[800] : p[700],
  800: p[200], 900: p[100], 950: p[50],
});

// Light mode greys: dark backgrounds become light ones and light text dark.
const lightGray = (g) => ({
  50: g[950], 100: g[900], 200: g[800], 300: g[700], 400: g[600], 500: g[500],
  600: g[300], 700: g[200], 800: '#ffffff', 900: g[50], 950: g[100],
});

const palettes = {
  gray: { dark: scheme.gray, light: lightGray(scheme.gray) },
  primary: { dark: darkAccent(scheme.primary), light: lightAccent(scheme.primary) },
  secondary: { dark: darkAccent(scheme.secondary), light: lightAccent(scheme.secondary) },
  highlight: { dark: darkAccent(scheme.highlight), light: lightAccent(scheme.highlight) },
};

const rgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
const variables = (mode) =>
  Object.fromEntries(
    Object.entries(palettes).flatMap(([name, p]) => SHADES.map((shade) => [`--${name}-${shade}`, rgb(p[mode][shade])]))
  );
const fromVariables = (name) =>
  Object.fromEntries(SHADES.map((shade) => [shade, `rgb(var(--${name}-${shade}) / <alpha-value>)`]));

const colorNames = {
  gray: fromVariables('gray'),
  blue: fromVariables('primary'), indigo: fromVariables('primary'), cyan: fromVariables('primary'),
  green: fromVariables('secondary'), purple: fromVariables('secondary'), pink: fromVariables('secondary'),
  yellow: fromVariables('highlight'),
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // One typeface across the whole site (Inter is stored in the site itself)
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
      },
      colors: colorNames,
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({ ':root': variables('dark'), 'html[data-theme="light"]': variables('light') });
    }),
  ],
};
