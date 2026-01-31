/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Primary Colors
        primary: "var(--color-primary)",
        "primary-light": "var(--color-primary-light)",
        "primary-dark": "var(--color-primary-dark)",

        // Secondary Colors
        secondary: "var(--color-secondary)",
        "secondary-light": "var(--color-secondary-light)",
        "secondary-dark": "var(--color-secondary-dark)",

        // Background Colors
        background: "var(--color-background)",
        "background-secondary": "var(--color-background-secondary)",
        "background-elevated": "var(--color-background-elevated)",

        // Text Colors
        text: "var(--color-text)",
        "text-secondary": "var(--color-text-secondary)",
        "text-tertiary": "var(--color-text-tertiary)",

        // Accent & Status Colors
        accent: "var(--color-accent)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",

        // Border & Divider
        border: "var(--color-border)",
        "border-light": "var(--color-border-light)",

        // Card & Surface
        card: "var(--color-card)",
        "card-border": "var(--color-card-border)",
        shadow: "var(--color-shadow)",
      },
    },
  },
  plugins: [],
};
