/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Terracotta — primary brand
        terra: {
          50:  '#FBF1EB',
          100: '#F5DDCD',
          200: '#EBB99A',
          300: '#DF9367',
          400: '#D17442',
          500: '#B6451F', // primary
          600: '#9A371A',
          700: '#7E2D17',
          800: '#5F2412',
          900: '#3F180C',
          950: '#260C06',
        },
        // Warm cream — background & surfaces
        cream: {
          25:  '#FFFCF6',
          50:  '#FEFAF3',
          100: '#FAF3E7',
          200: '#F2E6CF',
          300: '#E8D4AE',
          400: '#DDC18B',
          500: '#C9A668',
        },
        // Saffron — featured / accent / gold detail
        saffron: {
          300: '#F0CC75',
          400: '#E5B645',
          500: '#D4A017',
          600: '#B07F0F',
          700: '#8C620A',
          800: '#5E4106',
        },
        // Maroon — dark text / footer
        maroon: {
          700: '#6B1F1F',
          800: '#4F1717',
          900: '#330F0F',
          950: '#1F0808',
        },
        // Sage — subtle natural accent
        sage: {
          400: '#869B5C',
          500: '#6B7C3F',
          600: '#566731',
          700: '#3E4A22',
        },
        // Ink — neredeyse siyah, body text için sıcak alternatif
        ink: '#1A0F0A',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        'tightest': '-0.04em',
        'tighter-2': '-0.025em',
        'wider-2': '0.14em',
        'widest-2': '0.18em',
      },
      fontSize: {
        // Fluid display tipografi — mobilden masaüstüne otomatik scale
        'display-sm': ['clamp(1.875rem, 4vw + 0.5rem, 2.75rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'display-md': ['clamp(2.25rem, 5vw + 0.75rem, 3.75rem)', { lineHeight: '1.04', letterSpacing: '-0.035em' }],
        'display-lg': ['clamp(2.75rem, 7vw + 0.5rem, 5rem)', { lineHeight: '1.02', letterSpacing: '-0.04em' }],
        'display-xl': ['clamp(3.25rem, 9vw + 0.5rem, 6.5rem)', { lineHeight: '1', letterSpacing: '-0.045em' }],
      },
      boxShadow: {
        'soft': '0 2px 14px -2px rgba(95, 36, 18, 0.06), 0 1px 4px -1px rgba(95, 36, 18, 0.04)',
        'card': '0 8px 28px -8px rgba(95, 36, 18, 0.12), 0 2px 6px -2px rgba(95, 36, 18, 0.06)',
        'card-hover': '0 24px 48px -12px rgba(95, 36, 18, 0.22), 0 8px 16px -6px rgba(95, 36, 18, 0.10)',
        'lift': '0 28px 70px -20px rgba(31, 8, 8, 0.30)',
        'glow': '0 0 0 1px rgba(212, 160, 23, 0.35), 0 8px 32px -4px rgba(212, 160, 23, 0.25)',
        'glow-strong': '0 0 0 1px rgba(212, 160, 23, 0.6), 0 16px 48px -8px rgba(212, 160, 23, 0.35)',
        'inset-line': 'inset 0 -1px 0 0 rgba(95, 36, 18, 0.08)',
      },
      backgroundImage: {
        'kilim': "url(\"data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 0 L40 20 L20 40 L0 20 Z' fill='none' stroke='%23B6451F' stroke-width='0.5' opacity='0.06'/%3E%3C/svg%3E\")",
        'kilim-warm': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z' fill='none' stroke='%23B6451F' stroke-width='0.6' opacity='0.07'/%3E%3Cpath d='M30 12 L48 30 L30 48 L12 30 Z' fill='none' stroke='%23D4A017' stroke-width='0.4' opacity='0.10'/%3E%3C/svg%3E\")",
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.71 0 0 0 0 0.27 0 0 0 0 0.12 0 0 0 0.06 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        'radial-warm': 'radial-gradient(ellipse 80% 40% at 50% 0%, rgba(213, 110, 51, 0.10), transparent 60%)',
      },
      animation: {
        'pulse-soft': 'pulse-soft 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'slow-pan': 'slow-pan 14s ease-in-out infinite alternate',
        'marquee': 'marquee 32s linear infinite',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        'slow-pan': {
          '0%': { transform: 'scale(1.02) translate(0, 0)' },
          '100%': { transform: 'scale(1.08) translate(-1.2%, -0.8%)' },
        },
        'marquee': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}