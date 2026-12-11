/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.html',
    './blog/**/*.html',
    './privacy-policy/**/*.html',
    './terms/**/*.html',
    './assets/js/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        'vellum-bg': '#121212',
        'vellum-card': '#1C1C1E',
        'vellum-cream': '#F4F1EA',
        'vellum-accent': '#8AB4F8',
        'vellum-muted': '#A1A1AA',
      },
      fontFamily: {
        serif: [
          '"Playfair Display"',
          'Georgia',
          'Cambria',
          '"Times New Roman"',
          'Times',
          'serif',
        ],
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        'vellum-card': '0 12px 32px -8px rgba(0, 0, 0, 0.55)',
        'vellum-glow': '0 0 0 1px rgba(244, 241, 234, 0.08), 0 20px 50px -15px rgba(0, 0, 0, 0.75)',
      },
    },
  },
  plugins: [],
};
