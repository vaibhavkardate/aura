/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aura: {
          dark: "#0a0a16",
          glass: "rgba(15, 15, 35, 0.45)",
          border: "rgba(255, 255, 255, 0.08)",
          glow: "rgba(139, 92, 246, 0.15)",
          primary: "#8b5cf6",
          teal: "#06b6d4",
          rose: "#f43f5e",
          slate: "#94a3b8"
        }
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      animation: {
        'pulse-slow': 'pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'breath-guide': 'breath 12s ease-in-out infinite',
        'wave-slide': 'wave 20s linear infinite',
      },
      keyframes: {
        breath: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.4' },
          '33%': { transform: 'scale(1.6)', opacity: '0.9' }, // Inhale (4s)
          '66%': { transform: 'scale(1.6)', opacity: '0.9' }, // Hold (4s)
        },
        wave: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' }
        }
      }
    },
  },
  plugins: [],
}
