/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#171513',
        royal: '#2B1D17',
        gold: '#B08D57',
        cream: '#F3EBDD',
        taupe: '#B8A895',
      },
      fontFamily: {
        display: ['Amiri', 'Georgia', 'serif'],
        body: ['Almarai', 'system-ui', 'sans-serif'],
        latin: ['Cinzel', 'Georgia', 'serif'],
      },
      letterSpacing: {
        brand: '0.34em',
      },
      boxShadow: {
        luxe: '0 30px 80px -40px rgba(176,141,87,0.45)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(50%)' },
        },
        slide: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(320%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 1.2s ease-out both',
        marquee: 'marquee 26s linear infinite',
        slide: 'slide 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
