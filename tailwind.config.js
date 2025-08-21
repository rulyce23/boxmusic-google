/***** Tailwind classic config to avoid v4 CSS API quirks *****/
import forms from '@tailwindcss/forms'
import typography from '@tailwindcss/typography'

/**** @type {import('tailwindcss').Config} ****/
export default {
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.js',
    './resources/**/*.jsx',
    './resources/**/*.vue',
    './storage/framework/views/*.php',
    './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
  ],
  corePlugins: {
    preflight: false, // avoid conflicts with Bootstrap reset
  },
  theme: {
    extend: {
      colors: {
        brand: '#1db954',
      },
      fontFamily: {
        sans: ['Figtree','ui-sans-serif','system-ui','-apple-system','Segoe UI','Roboto','Helvetica Neue','Arial','Noto Sans','Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol']
      }
    },
  },
  plugins: [forms, typography],
}

