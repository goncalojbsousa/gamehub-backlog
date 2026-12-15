import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    // Seasonal event themes (colour classes live next to the event dates).
    "./src/lib/events/**/*.ts",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        color_main: "var(--color_main)",
        color_sec: "var(--color_sec)",
        color_hover: "var(--color_hover)",
        color_reverse: "var(--color_reverse)",
        color_reverse_sec: "var(--color_reverse_sec)",
        color_text: "var(--color_text)",
        color_text_sec: "var(--color_text_sec)",
        color_icons: "var(--color_icons)",
        color_accent: "var(--color_accent)",
        btn_logout: "var(--btn_logout)",
        border_detail: "var(--border_detail)",
        border_detail_sec: "var(--border_detail_sec)",
        input_detail: "var(--input_detail)",
        color_error: "var(--color_error)",
        color_success: "var(--color_success)",
        color_click: "var(--color_click)",
      }
    },
  },
  darkMode: 'class',
  plugins: [],
};
export default config;
