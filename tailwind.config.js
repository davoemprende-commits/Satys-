/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        malva: '#B57A96',
        'malva-suave': '#E8D3DE',
        crema: '#FBF7F9',
        tinta: '#4A3B44',
        'verde-ok': '#7FA98D',
        'coral-alerta': '#D98880',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Karla', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
