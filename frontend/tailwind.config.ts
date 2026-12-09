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
          50: "#FDF4F6",
          100: "#FAE6EB",
          200: "#F3CBD6",
          300: "#E4A3B6",
          400: "#CA6B87",
          500: "#A13457",
          600: "#7E203E",
          700: "#631730",
          800: "#4A1525", // Deep Wine Primary
          900: "#350C19",
          950: "#1F050D",
        },
        ivory: {
          50: "#FFFFFF",
          100: "#FDF9F7", // Pearl Silk Ivory
          200: "#FAF1EE",
          300: "#F3E4DF",
          400: "#E8D1CA",
          500: "#D7B9B0",
        },
        rose: {
          quartz: "#F2D5DC",
          muted: "#C97D8D",
          blush: "#E8A9B8",
          light: "#F9E7EC",
          dark: "#964E5F",
        },
        gold: {
          champagne: "#F2DEC0",
          light: "#E7C58E",
          antique: "#C89D56",
          dark: "#946B2B",
        },
        charcoal: {
          50: "#756F76",
          100: "#585159",
          200: "#423C43",
          800: "#2C272D",
          900: "#211D22",
          950: "#151216",
        },
        softgrey: {
          50: "#FCF9FA",
          100: "#F6EFF1",
          200: "#EFE6E8",
          300: "#E3D6D9",
          400: "#CEBCC0",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 4px 20px rgba(74, 21, 37, 0.05)",
        card: "0 10px 35px -5px rgba(74, 21, 37, 0.09), 0 4px 12px rgba(201, 125, 141, 0.08)",
        glass: "0 8px 32px 0 rgba(74, 21, 37, 0.1), inset 0 1px 0 0 rgba(255, 255, 255, 0.85)",
        modal: "0 20px 60px rgba(53, 12, 25, 0.22)",
        glow: "0 0 45px rgba(201, 125, 141, 0.28)",
      },
      animation: {
        "float-slow": "floatSlow 7s ease-in-out infinite",
        "float-delayed": "floatSlow 9s ease-in-out 2s infinite",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1.5deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.04)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
