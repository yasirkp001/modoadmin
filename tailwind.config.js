/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#1a1a1a',
        text: '#ffffff',
        primary: '#ffffff',
      },
    },
  },
  plugins: [],
}
