/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body:    ['IBM Plex Sans', 'sans-serif'],
        mono:    ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        surface: {
          900: '#080c14', 800: '#0d1421',
          700: '#121b2e', 600: '#1a2540', 500: '#243055',
        },
        accent:  { DEFAULT: '#22d3ee', dim: '#0891b2', glow: '#67e8f9' },
        danger:  '#f43f5e',
        warning: '#fb923c',
        success: '#34d399',
      },
      boxShadow: {
        glow:    '0 0 20px rgba(34,211,238,0.15)',
        'glow-lg':'0 0 40px rgba(34,211,238,0.2)',
      },
      keyframes: {
        fadeUp: { from:{opacity:0,transform:'translateY(16px)'}, to:{opacity:1,transform:'translateY(0)'} },
        fadeIn: { from:{opacity:0}, to:{opacity:1} },
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
      },
    },
  },
  plugins: [],
}
