/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: '#F6F3EC',
        ivory: '#FBF8F2',
        paper: '#FFFDF8',
        ink: '#2B2620',
        muted: '#8C8274',
        line: '#E7E0D2',
        copper: '#C0623F',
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
