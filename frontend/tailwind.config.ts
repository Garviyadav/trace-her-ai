import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          50: "#FAF3F5",
          100: "#F4E4E8",
          200: "#E8C8D2",
          300: "#D7A2B2",
          400: "#B85D77",
          500: "#8B2643",
          600: "#6B1D35",
          700: "#5C1D31",
          800: "#4A1525", // Primary Brand
          900: "#360F1B",
          950: "#220810",
        },
        ivory: {
          50: "#FFFFFF",
          100: "#FDFBF7", // Main background
          200: "#F7F3ED",
          300: "#EFE8DC",
          400: "#E4D9C7",
          500: "#D5C4AA",
        },
        rose: {
          muted: "#C27D88",
          light: "#E8C8CD",
          dark: "#9E5B66",
        },
        gold: {
          light: "#E5C287",
          antique: "#C89D56", // Antique Gold
          dark: "#966E2B",
        },
        charcoal: {
          50: "#706E75",
          100: "#525057",
          200: "#3D3B42",
          800: "#2B2930",
          900: "#232127", // Primary text
          950: "#18171B",
        },
        softgrey: {
          50: "#FBFBF9",
          100: "#F4F3F0",
          200: "#ECE9E2", // Secondary surface
          300: "#DFDCD5",
          400: "#C7C4BC",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 2px 10px rgba(35, 33, 39, 0.04)",
        card: "0 4px 20px rgba(35, 33, 39, 0.06)",
        modal: "0 10px 35px rgba(35, 33, 39, 0.15)",
      },
    },
  },
  plugins: [],
};
export default config;
