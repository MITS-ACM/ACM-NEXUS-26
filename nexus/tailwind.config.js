/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        'nexus-bg':       '#121212',
        'nexus-surface':  '#1E1E1E',
        'nexus-elevated': '#2A2A2A',
        'nexus-blue':     '#007BFF',
        'nexus-crimson':  '#DC3545',
        'nexus-green':    '#28A745',
        'nexus-amber':    '#FFC107',
        'nexus-gray':     '#6C757D',
        'nexus-text':     '#FFFFFF',
        'nexus-text-sec': '#B0B0B0',
        'nexus-border':   'rgba(255,255,255,0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
