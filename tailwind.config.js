/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        crust: '#f4c27a',
        sauce: '#e0492f',
        cheese: '#f7c948',
        basil: '#4caf50',
        brand: {
          50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74',
          400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c',
          800: '#9a3412', 900: '#7c2d12',
        },
      },
      keyframes: {
        floatUp: {
          '0%': { transform: 'translateY(0) scale(0.8)', opacity: '0' },
          '15%': { transform: 'translateY(-8px) scale(1.1)', opacity: '1' },
          '100%': { transform: 'translateY(-64px) scale(1)', opacity: '0' },
        },
        pop: {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        steam: {
          '0%': { transform: 'translateY(0) scaleX(1)', opacity: '0' },
          '30%': { opacity: '0.6' },
          '100%': { transform: 'translateY(-26px) scaleX(1.6)', opacity: '0' },
        },
        sparkle: {
          '0%,100%': { transform: 'scale(0.6) rotate(0deg)', opacity: '0.3' },
          '50%': { transform: 'scale(1.2) rotate(180deg)', opacity: '1' },
        },
        wiggle: {
          '0%,100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shake: {
          '0%,100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
        confettiFall: {
          '0%': { transform: 'translateY(-10vh) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(90vh) rotate(720deg)', opacity: '0' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        floatUp: 'floatUp 1.1s ease-out forwards',
        pop: 'pop 0.25s ease-out',
        steam: 'steam 1.8s ease-out infinite',
        sparkle: 'sparkle 1.2s ease-in-out infinite',
        wiggle: 'wiggle 0.4s ease-in-out',
        slideUp: 'slideUp 0.3s ease-out',
        shake: 'shake 0.3s ease-in-out',
        pulseRing: 'pulseRing 1s ease-out infinite',
      },
    },
  },
  plugins: [],
};
