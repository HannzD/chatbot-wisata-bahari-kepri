export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#102a2e',
        deep: '#073b42',
        'deep-2': '#0b4f56',
        shallow: '#147d7a',
        'shallow-soft': '#a8d8d2',
        sand: '#f7f1e6',
        'sand-deep': '#eadcc4',
        cream: '#fffaf1',
        gold: '#d5a13a',
        'gold-dark': '#7c4f0d',
        maroon: '#7a2e35',
        line: '#d9c9ae',
        muted: '#52696b',
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans Variable"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        chat: '0 24px 70px -38px rgba(7, 59, 66, 0.45)',
        lift: '0 18px 40px -30px rgba(7, 59, 66, 0.45)',
      },
      maxWidth: {
        page: '1180px',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blink: {
          '0%, 80%, 100%': { opacity: '0.25', transform: 'translateY(0)' },
          '40%': { opacity: '1', transform: 'translateY(-2px)' },
        },
      },
      animation: {
        rise: 'rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both',
        fade: 'fade 300ms ease-out both',
        blink: 'blink 1.1s infinite',
      },
    },
  },
  plugins: [],
}
