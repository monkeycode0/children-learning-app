/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'kids-blue': '#87CEEB',
        'kids-orange': '#FFA500',
        'kids-green': '#6BCF7F',
        'kids-purple': '#A78BFA',
        'kids-pink': '#F472B6',
        'kids-yellow': '#FFD93D',
      },
      borderRadius: {
        'kids': '1.5rem',
        'kids-lg': '2rem',
      },
      animation: {
        'bounce-kids': 'bounce 1s ease-in-out',
        'pulse-kids': 'pulse 2s ease-in-out infinite',
        'shake-kids': 'shake 0.5s ease-in-out',
      },
      keyframes: {
        bounce: {
          '0%, 20%, 53%, 80%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '40%, 43%': { transform: 'translate3d(0, -8px, 0)' },
          '70%': { transform: 'translate3d(0, -4px, 0)' },
          '90%': { transform: 'translate3d(0, -2px, 0)' },
        },
        pulse: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' },
        },
      },
    },
  },
  plugins: [],
}