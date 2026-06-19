/** @type {import('tailwindcss').Config} */
export default {
  // iFrame embedding provides CSS isolation from the parent page
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
