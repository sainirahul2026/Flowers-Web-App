/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        blush: {
          50: '#FDF6F7',
          100: '#FAEAED',
          200: '#F6DADF',
          300: '#E8B4BC',
          400: '#D48F9B',
        },
        cream: {
          50: '#FFFEFC',
          100: '#FCF9F5',
          200: '#FAF5EE',
        },
        beige: {
          100: '#F2EAE1',
          200: '#E7DDD1',
          300: '#D6C7B5',
        },
        sage: {
          50: '#F3F6F3',
          100: '#E5ECE6',
          300: '#A3B6A6',
          500: '#7D9482',
          700: '#5D7362',
        },
        rosegold: {
          300: '#D6A49B',
          400: '#C58B7D',
          500: '#B76E79',
          600: '#9E5B65',
          700: '#82464F',
        },
        espresso: {
          600: '#6D6059',
          700: '#4E433E',
          900: '#2B2320',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 18px 45px -18px rgba(43, 35, 32, 0.12)',
        soft: '0 10px 30px -12px rgba(183, 110, 121, 0.16)',
      },
    },
  },
  plugins: [],
};
