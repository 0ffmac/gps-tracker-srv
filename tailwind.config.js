const { backgroundImage } = require("tailwindcss/defaultTheme");

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        ...backgroundImage,
        "text-gold-gradient": "linear-gradient(to right, #D4AF37, #B8860B)",
        "linear-to-t": "linear-gradient(to top, var(--tw-gradient-stops))",
        "linear-to-tr":
          "linear-gradient(to top right, var(--tw-gradient-stops))",
        "linear-to-r": "linear-gradient(to right, var(--tw-gradient-stops))",
        "linear-to-br":
          "linear-gradient(to bottom right, var(--tw-gradient-stops))",
        "linear-to-b": "linear-gradient(to bottom, var(--tw-gradient-stops))",
        "linear-to-bl":
          "linear-gradient(to bottom left, var(--tw-gradient-stops))",
        "linear-to-l": "linear-gradient(to left, var(--tw-gradient-stops))",
        "linear-to-tl":
          "linear-gradient(to top left, var(--tw-gradient-stops))",
      },
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        surface: '#1A1A1A',

        gold: {
          100: '#FCF6E8',
          200: '#F8EBCF',
          300: '#EEDBAA',
          400: '#D4AF37',
          500: '#B8860B',
        },
      },
      borderRadius: {},
      animation: {},
      keyframes: {},
    },
  },
  plugins: [],
};

module.exports = config;
