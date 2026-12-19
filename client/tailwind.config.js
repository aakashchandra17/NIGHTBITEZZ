/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        nb: {
          bg: '#050610',
          bg2: '#0B1020',
          card: '#101426',
          purple: '#A855F7',
          blue: '#00D9FF',
          pink: '#FF36C9',
          orange: '#FF762E',
          text: '#FFFFFF',
          muted: '#A7AEC2',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-purple': '0 0 24px rgba(168, 85, 247, 0.38)',
        'neon-blue': '0 0 24px rgba(0, 217, 255, 0.35)',
        'neon-orange': '0 0 24px rgba(255, 118, 46, 0.45)',
        'neon-pink': '0 0 24px rgba(255, 54, 201, 0.35)',
      },
      animation: {
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 0.75 },
          '50%': { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
