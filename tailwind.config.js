/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#f7f3ea',
        ink: '#1f2b22',
        forest: '#21422c',
        sage: '#5c7260',
        ochre: '#b87d32',
        berry: '#8c354b',
      },
    },
  },
  plugins: [],
};
