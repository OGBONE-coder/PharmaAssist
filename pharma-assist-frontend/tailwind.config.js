/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1.125rem', { lineHeight: '1.75rem' }], // 18px
        lg: ['1.25rem', { lineHeight: '1.75rem' }],
        xl: ['1.5rem', { lineHeight: '2rem' }],
        '2xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '3xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '4xl': ['3rem', { lineHeight: '1' }],
        '5xl': ['3.75rem', { lineHeight: '1' }],
      },
      colors: {
        primary: {
          DEFAULT: '#1A1A1A',
          light: '#3A3A3A',
          dark: '#0F0F0F',
        },
        medical: {
          DEFAULT: '#5F7F6E',   // votre vert médical
          light: '#EAF5EF',
          dark: '#365A49',
        },
        urgent: '#D8893A',
        background: '#FAFAF8',
        card: '#FFFFFF',
        text: {
          primary: '#202124',
          secondary: '#666A73',
        },
        border: '#E7E2DC',
        lavender: '#8F5AF7',
        blush: '#F6DDE8',
        peach: '#FFF0D6',
        skysoft: '#E7F4FB',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};