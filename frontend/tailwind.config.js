/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sse: {
          orange: '#F97316',
          navy: '#1E3A5F',
          steel: '#4B5563',
          light: '#F8FAFC'
        }
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['Source Sans 3', 'sans-serif']
      }
    },
  },
  plugins: [],
}
