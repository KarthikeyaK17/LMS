/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:  ['"Outfit"', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream:   '#FFFCF7',
        stone:   '#FAF6F0',
        warm:    '#F5EDE0',
        mist:    '#F0E8D8',
        silk:    '#E8D5B8',
        pale:    '#D4B896',
        soft:    '#B8976A',
        mid:     '#7A5C38',
        ink:     '#3D2B0E',
        charcoal:'#1A1208',
        or: {
          50:  '#FFF8F0',
          100: '#FFF0DC',
          200: '#FFE0B2',
          300: '#FFB347',
          400: '#F57C00',
          500: '#E65100',
          600: '#BF360C',
          700: '#7A2D00',
        },
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
      },
    },
  },
  plugins: [],
}
