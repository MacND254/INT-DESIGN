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
          black: 'rgb(var(--luxury-black-rgb, 10 10 10) / <alpha-value>)',
          gold: 'rgb(var(--luxury-gold-rgb, 212 175 55) / <alpha-value>)',
          'gold-light': 'rgb(var(--luxury-gold-light-rgb, 230 201 104) / <alpha-value>)',
          'gold-dark': 'rgb(var(--luxury-gold-dark-rgb, 179 143 34) / <alpha-value>)',
          white: 'rgb(var(--luxury-white-rgb, 255 255 255) / <alpha-value>)',
          cream: 'rgb(var(--luxury-cream-rgb, 245 242 235) / <alpha-value>)',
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
