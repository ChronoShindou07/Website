import colors from 'tailwindcss/colors';
import defaultTheme from 'tailwindcss/defaultTheme';

// ─── Colour scheme ─────────────────────────────────────────────────────────
// The page code uses Tailwind's colour names (blue, green, purple...). Each
// scheme below decides what those names actually look like, so the whole
// site changes colour from this one place. Pick a scheme with SCHEME.
//   primary   = buttons, links, highlights (the code's "blue", "indigo", "cyan")
//   secondary = second accent (the code's "green", "purple", "pink")
//   highlight = awards and stars (the code's "yellow")
//   gray      = backgrounds, cards and text greys
const SCHEME = process.env.SITE_THEME || 'ocean'; // chosen: Ocean & Amber

// Buttons use shade 600 with white text; for light hues use a darker shade
// there so the text stays easy to read.
const darkerButtons = (palette) => ({ ...palette, 600: palette[700], 700: palette[800] });

const SCHEMES = {
  original: null, // the colours the site was designed with
  teal: { gray: colors.slate, primary: darkerButtons(colors.teal), secondary: colors.sky, highlight: colors.amber },
  indigo: { gray: colors.slate, primary: colors.indigo, secondary: colors.violet, highlight: colors.amber },
  ocean: { gray: colors.slate, primary: darkerButtons(colors.sky), secondary: colors.amber, highlight: colors.amber },
};

const s = SCHEMES[SCHEME];
const colorNames = s
  ? { gray: s.gray, blue: s.primary, indigo: s.primary, cyan: s.primary, green: s.secondary, purple: s.secondary, pink: s.secondary, yellow: s.highlight }
  : {};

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
  plugins: [],
};
