/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // SCROLLA Typography
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        serif: ['Instrument Serif', 'serif'],
      },

      // SCROLLA Color Palette - Light Mode
      colors: {
        // Backgrounds
        'scrolla-bg-primary': 'var(--bg-primary)',
        'scrolla-bg-secondary': 'var(--bg-secondary)',
        'scrolla-bg-card': 'var(--bg-card)',
        
        // Accents
        'scrolla-accent-primary': 'var(--accent-primary)',
        'scrolla-accent-secondary': 'var(--accent-secondary)',
        
        // Text
        'scrolla-text-primary': 'var(--text-primary)',
        'scrolla-text-secondary': 'var(--text-secondary)',
        
        // Utility
        'scrolla-border': 'var(--border)',
        'scrolla-success': 'var(--success)',
        'scrolla-danger': 'var(--danger)',
        
        // Legacy compatibility
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#E8622A',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        secondary: {
          400: '#5B82F4',
          500: '#2A5CE8',
          600: '#1d4ed8',
        },
      },

      // SCROLLA Spacing
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },

      // SCROLLA Border Radius
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // SCROLLA Animation Keyframes
      animation: {
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 0.2s ease-out',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'heart-burst': 'heartBurst 0.3s ease-out',
        'bounce-subtle': 'bounceSubtle 0.3s ease-out',
      },

      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        heartBurst: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
        bounceSubtle: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },

      // SCROLLA Transition Timing
      transitionTimingFunction: {
        'scrolla': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'scrolla-spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },

      // SCROLLA Box Shadow
      boxShadow: {
        'scrolla-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'scrolla': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
        'scrolla-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        'scrolla-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
        'scrolla-glow': '0 0 20px rgba(232, 98, 42, 0.3)',
        'scrolla-glow-secondary': '0 0 20px rgba(42, 92, 232, 0.3)',
      },

      // Background Image for noise texture
      backgroundImage: {
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
