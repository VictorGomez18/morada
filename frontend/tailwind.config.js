export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3EB', linen: '#EFE8DA', sand: '#E0D5C0', clay: '#A8573E',
        ink: { DEFAULT: '#211E1A', soft: '#4A453D', mute: '#6B6458' },
        olive: { DEFAULT: '#4D5532', deep: '#262B1B', soft: '#8C9468', mist: '#DCDFC8' },
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Instrument Sans Variable"', '"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1360px' },
      transitionTimingFunction: { out: 'cubic-bezier(.22,1,.36,1)' },
    },
  },
  plugins: [],
}
