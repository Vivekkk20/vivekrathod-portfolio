/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#FFFFFF',
        surface: {
          DEFAULT: '#F7FAFF',
          50: '#FAFBFD',
          100: '#F7FAFF',
          200: '#EFF4FA',
          300: '#E5ECF5',
        },
        navy: {
          DEFAULT: '#0B192C',
          50: '#F0F4F9',
          100: '#D9E3F0',
          800: '#0F223D',
          900: '#0B192C',
          950: '#060E18',
        },
        blue: {
          electric: '#005CE6',
          deep: '#0F172A',
        },
        cyan: {
          accent: '#00D2FF',
        },
        border: {
          DEFAULT: '#E5ECF5',
          light: '#EEF2F8',
          hover: '#CBD5E1',
        },
        text: {
          main: '#17243A',
          muted: '#526277',
          light: '#6E7F94',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        '3d-primary': '0 10px 0 #004ecc, 0 15px 25px rgba(0, 102, 255, 0.35)',
        '3d-primary-hover': '0 14px 0 #004ecc, 0 20px 30px rgba(0, 102, 255, 0.45)',
        '3d-primary-active': '0 4px 0 #004ecc, 0 8px 15px rgba(0, 102, 255, 0.35)',
        '3d-card': '0 20px 40px -15px rgba(15, 23, 42, 0.07), 0 0 1px 1px rgba(229, 236, 245, 0.8)',
        '3d-card-hover': '0 30px 60px -15px rgba(0, 102, 255, 0.12), 0 0 2px 1px rgba(0, 102, 255, 0.3)',
        'glass': '0 8px 32px 0 rgba(11, 25, 44, 0.05)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
      },
      animation: {
        float: 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
