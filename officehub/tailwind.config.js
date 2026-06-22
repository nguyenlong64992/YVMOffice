/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#534AB7',
          dark: '#3C3489',
          light: '#EEEDFE',
        },
      },
    },
  },
  plugins: [],
}
