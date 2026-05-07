import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-bricolage)", "system-ui", "sans-serif"],
      },
      colors: {
        stbr: {
          cream: "#FBF1CC",
          green: "#1F4D2E",
          "green-dark": "#163821",
          yellow: "#E8C547",
          "yellow-hover": "#D4B43E",
          text: "#0F1F12",
        },
      },
    },
  },
  plugins: [],
};

export default config;
