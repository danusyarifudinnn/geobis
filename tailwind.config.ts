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
                "canvas": "#FDFBF7",
                "indigo": "#1C3041",
                "bata": "#9B4422",
                "sogan": "#C5A880",
                "rimba": "#2E5C55",
                "emerald": "#10B981",
            },
        },
    },
    plugins: [],
};
export default config;
