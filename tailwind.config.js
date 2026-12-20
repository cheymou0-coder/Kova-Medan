/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        roast: {
          950: "#110F0D",
          900: "#181512",
          850: "#211C18",
          800: "#2B241F",
        },
        cream: {
          50: "#FAF8F5",
          100: "#F6F1E9",
          200: "#EAE1D3",
          300: "#D6C8B4",
        },
        cedar: {
          400: "#DFA978",
          500: "#C68B59",
          600: "#A16B3E",
          700: "#784C28",
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
