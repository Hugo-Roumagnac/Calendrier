/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Valeurs définies dans src/index.css (:root = nuit d'hiver, .theme-paper = papier crème)
        linen: 'rgb(var(--c-linen) / <alpha-value>)',
        ivory: 'rgb(var(--c-ivory) / <alpha-value>)',
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        copper: 'rgb(var(--c-copper) / <alpha-value>)',
        pine: '#1F4A39',
        brick: '#B0432E',
        kraft: '#D8C3A1',
        gold: '#C9A35E',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(60,45,20,.04), 0 12px 40px -12px rgba(60,45,20,.18)',
        paper: '0 2px 4px rgba(60,45,20,.06), 0 18px 40px -18px rgba(60,45,20,.35)',
      },
      letterSpacing: {
        caps: '0.18em',
      },
    },
  },
  plugins: [],
};
