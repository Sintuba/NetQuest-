import type { Config } from "tailwindcss";

const config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}", "./domain/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        shell: "#f7fbff",
        mist: "#dfeafb",
        ember: "#ff7a18",
        reef: "#4f8cff",
        current: "#2dc7a1",
        gold: "#ffcf5f",
        rose: "#ff647a"
      },
      fontFamily: {
        display: ['"Avenir Next Condensed"', '"Arial Narrow"', "sans-serif"],
        body: ['"Hiragino Sans"', '"BIZ UDPGothic"', '"Segoe UI"', "sans-serif"]
      },
      boxShadow: {
        panel: "0 18px 40px rgba(8, 17, 31, 0.08)",
        float: "0 24px 64px rgba(79, 140, 255, 0.18)"
      },
      backgroundImage: {
        "dashboard-grid":
          "linear-gradient(rgba(8, 17, 31, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(8, 17, 31, 0.06) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
} satisfies Config;

export default config;
