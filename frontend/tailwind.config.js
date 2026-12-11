/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#111827',
        violetPrimary: '#7C3AED',
        violetElectric: '#8B5CF6',
        coralAccent: '#FF6B6B',
        orangeWarm: '#FF9F43',
        lavenderSoft: '#F3E8FF',
        offwhite: '#FAFAFC',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(17, 24, 39, 0.08)',
        glow: '0 20px 50px -15px rgba(124, 58, 237, 0.35)',
      },
    },
  },
  plugins: [],
};
