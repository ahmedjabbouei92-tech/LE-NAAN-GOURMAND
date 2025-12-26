/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Le Naan Gourmand Design - Sombre & Élégant
        primary: {
          DEFAULT: '#B3E654', // Vert pistache du logo
          light: '#C4ED7D',
          dark: '#9AD43A',
          foreground: '#000000',
        },
        secondary: {
          DEFAULT: '#1A1A1A',
          foreground: '#FFFFFF',
        },
        background: '#000000', // Noir profond
        foreground: '#FFFFFF', // Blanc
        card: {
          DEFAULT: '#1A1A1A', // Gris très foncé
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#2A2A2A',
          foreground: '#A0A0A0',
        },
        border: '#333333',
        accent: {
          DEFAULT: '#B3E654', // Vert pistache
          foreground: '#000000',
        },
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