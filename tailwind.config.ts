import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        felt: {
          DEFAULT: '#2d5a27',
          dark: '#1e3d1a',
          light: '#3a7a32',
        },
      },
      fontFamily: {
        card: ['Georgia', 'serif'],
      },
    },
  },
};

export default config;
