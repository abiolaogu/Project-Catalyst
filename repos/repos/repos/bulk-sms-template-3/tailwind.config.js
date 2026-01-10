/** @type {import('tailwindcss').Config} */
export default {
  content: [ "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#F87171',  // Example primary color
        secondary: '#D3D3D3',  // Example secondary color
        accent: '#10B981',  // Example accent color
        dsv: '#1D4ED8',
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

