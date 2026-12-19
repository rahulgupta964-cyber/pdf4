import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink: "#172033", muted: "#718096", brand: "#6257E8", canvas: "#F6F7FB" },
    boxShadow: { soft: "0 12px 40px rgba(27, 39, 74, .07)" }
  }},
  plugins: []
};
export default config;
