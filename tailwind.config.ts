import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          black: '#0A0A0A',
          gold: '#D4AF37',
          'gold-light': '#E6C968',
          'gold-dark': '#B38F22',
          white: '#FFFFFF',
          cream: '#F5F2EB',
        },
      },
      fontFamily: {
        serif: ['var(--font-el-messiri)', 'serif'],
        sans: ['var(--font-plus-jakarta)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
