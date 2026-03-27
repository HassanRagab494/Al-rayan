/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'rayan-blue': '#1e40af', 
        'rayan-gold': '#fbbf24', 
      },
    },
  },
  plugins: [],
}