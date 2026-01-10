/** @type {import('tailwindcss').Config} */
export default {
  content: [ "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#4F46E5',  // Example primary color
        secondary: '#DC2626',  // Example secondary color
        accent: '#1F1F24',  // Example accent color
        dsv: '#FFFFFF',
      },
      fontFamily:{
        sans:['Roboto',' sans-serif']
      },
      gridTemplateColumns:{
    '70/30':'70% 28%'
      },
    },
  },
  plugins: [],
}

