/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Design Guidelines Colors
        primary: {
          DEFAULT: '#1A4D2E',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#F5F1E8',
          foreground: '#1A4D2E',
        },
        accent: {
          DEFAULT: '#E07A5F',
          foreground: '#FFFFFF',
        },
        background: '#F5F1E8',
        foreground: '#1A4D2E',
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#2D3436',
        },
        muted: {
          DEFAULT: '#E8E4D9',
          foreground: '#6B7280',
        },
        border: '#D1CFC7',
        destructive: {
          DEFAULT: '#DC2626',
          foreground: '#FFFFFF',
        },
      },
      fontFamily: {
        heading: ['Playfair Display', 'serif'],
        body: ['Manrope', 'sans-serif'],
        accent: ['Caveat', 'cursive'],
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};