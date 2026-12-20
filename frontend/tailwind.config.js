/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        farm: {
          green: '#2F5D34',
          greenHover: '#254B29',
          greenMark: '#437848',
          greenDark: '#1E4622',
          sageBg: '#EFF3EC',
          sageActive: '#DCE8D9',
          sageSoft: '#E3ECE0',
          sageLight: '#EDF2EA',
          sageBorder: '#DFE6DC',
          canvas: '#F6F8F5',
          cardBorder: '#E2E7E0',
          tableHead: '#EFF2EE',
          inputBorder: '#CFD8CC',
          text: '#1F2721',
          body: '#354037',
          muted: '#6B756D',
          pendingBg: '#F6EBD4',
          pendingText: '#9E6E1A',
          progressBg: '#E2ECF5',
          progressText: '#2E5D8A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
};
