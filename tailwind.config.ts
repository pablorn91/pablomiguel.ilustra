import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter'", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "'Inter'", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#f2fafa",
        ink: "#282b2b",
        muted: "#5c6161",
        accent: {
          DEFAULT: "#86bfac",
          soft: "#cad9d3",
          dark: "#5c9581",
        },
        line: "#b0c2ba",
      },
    },
  },
  plugins: [],
};

export default config;
