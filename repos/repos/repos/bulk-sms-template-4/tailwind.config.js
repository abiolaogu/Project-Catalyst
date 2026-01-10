/** @type {import('tailwindcss').Config} */
export default {
  content: [ "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0D9488',  // Example primary color
        secondary: '#D3D3D3',  // Example secondary color
        accent: '#0E538C',  // Example accent color
        dsv: '#FBFBFB',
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

