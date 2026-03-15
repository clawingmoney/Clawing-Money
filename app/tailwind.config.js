/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#060810',
        surface: '#0c1020',
        border:  '#1e2a40',
        accent:  '#ff3c3c',
        cyan:    '#00e5ff',
        sol:     '#9945FF',
        sol2:    '#14F195',
        muted:   '#6b7a99',
      },
      fontFamily: {
        mono: ['var(--font-mono)', 'Space Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
