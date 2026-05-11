/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Rose — primary brand. Modern, romantic, sophisticated. (Wine-pink, üniversel hitap)
        rose: {
          50:  '#FDF2F4',
          100: '#FBE5EA',
          200: '#F5C0CA',
          300: '#EC95A6',
          400: '#DE6B82',
          500: '#C8425F', // primary
          600: '#A82E4C',
          700: '#85213D',
          800: '#631A30',
          900: '#421321',
          950: '#260A12',
        },
        // Cream — sıcak açık yüzeyler ve background
        cream: {
          50:  '#FDFBF6',
          100: '#FAF6EC',
          200: '#F4ECD9',
          300: '#EADBBB',
          400: '#DCC598',
        },
        // Stone — sıcak nötr grays (border, secondary text, divider)
        stone: {
          50:  '#F8F7F4',
          100: '#EFEDE7',
          200: '#DDD9CF',
          300: '#BAB4A4',
          400: '#8E8674',
          500: '#6B6354',
          600: '#4F4838',
          700: '#3A3528',
          800: '#26221A',
          900: '#16140E',
        },
        // Gold — refined accent (öne çıkan / premium / featured)
        gold: {
          300: '#F0CC75',
          400: '#E5B645',
          500: '#D4A017',
          600: '#B07F0F',
          700: '#8C620A',
        },
        // Sage — destekleyici doğal aksan (opsiyonel kullanım)
        sage: {
          300: '#B8C29A',
          400: '#94A375',
          500: '#75864F',
          600: '#5A6A3B',
          700: '#42502B',
        },
        // Ink — sıcak derin siyah, body text
        ink: '#13110D',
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
        'display-lg': ['clamp(2.75rem, 7vw + 0.5rem, 5rem)',    { lineHeight: '1.02', letterSpacing: '-0.04em' }],
        'display-xl': ['clamp(3.25rem, 9vw + 0.5rem, 6.5rem)',  { lineHeight: '1',    letterSpacing: '-0.045em' }],
      },
      borderRadius: {
        'xl2': '1.125rem',
        '2xl2': '1.375rem',
      },
      boxShadow: {
        // Çok katmanlı, modern, dingin gölgeler — ink rengiyle harmonize
        'soft':       '0 2px 8px -2px rgba(19, 17, 13, 0.05), 0 1px 3px -1px rgba(19, 17, 13, 0.04)',
        'card':       '0 10px 28px -10px rgba(19, 17, 13, 0.10), 0 3px 8px -2px rgba(19, 17, 13, 0.06)',
        'card-hover': '0 28px 56px -16px rgba(19, 17, 13, 0.18), 0 10px 20px -6px rgba(19, 17, 13, 0.09)',
        'lift':       '0 36px 72px -20px rgba(19, 17, 13, 0.26), 0 14px 28px -10px rgba(19, 17, 13, 0.13)',
        'glow-gold':  '0 0 0 1px rgba(212, 160, 23, 0.30), 0 12px 32px -4px rgba(212, 160, 23, 0.18)',
        'glow-rose':  '0 0 0 1px rgba(200, 66, 95, 0.25), 0 16px 40px -8px rgba(200, 66, 95, 0.18)',
        'inset-line': 'inset 0 -1px 0 0 rgba(19, 17, 13, 0.06)',
        'ring-soft':  '0 0 0 1px rgba(19, 17, 13, 0.06)',
      },
      backgroundImage: {
        // Sıcak atmosfer, derinlik — bölgesel desen yok, modern dokular
        'radial-warm':   'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(200, 66, 95, 0.08), transparent 65%)',
        'radial-cream':  'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(220, 197, 152, 0.18), transparent 70%)',
        'mesh-soft':     'radial-gradient(at 20% 10%, rgba(200, 66, 95, 0.10) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(212, 160, 23, 0.10) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(220, 197, 152, 0.20) 0px, transparent 60%)',
        'grain':         "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.07 0 0 0 0 0.06 0 0 0 0 0.05 0 0 0 0.05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        'dots':          "radial-gradient(rgba(19, 17, 13, 0.08) 1px, transparent 1px)",
      },
      backgroundSize: {
        'dots': '20px 20px',
      },
      animation: {
        'pulse-soft':     'pulse-soft 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up':        'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in':        'fade-in 0.4s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shimmer':        'shimmer 2s linear infinite',
        'slow-pan':       'slow-pan 14s ease-in-out infinite alternate',
        'marquee':        'marquee 32s linear infinite',
        'float':          'float 6s ease-in-out infinite',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.55' },
        },
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        'slow-pan': {
          '0%':   { transform: 'scale(1.02) translate(0, 0)' },
          '100%': { transform: 'scale(1.08) translate(-1.2%, -0.8%)' },
        },
        'marquee': {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}