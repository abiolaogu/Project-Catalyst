/** @type {import('tailwindcss').Config} */
export default {
  content: [ "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {colors: {
      primary: ' #eab308',
      secondary: '#BAE6FD',  // Example secondary color
      accent: '#0284C7',  // Example accent color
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

