/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#50C878",
        "primary-dark": "#3DA261",
        "primary-light": "#7DDFA0",
        "background-dark": "#121212",
        "card-dark": "#1E1E1E",
        "border-dark": "#2C2C2C",
        "text-primary-dark": "#F2F2F2",
        "text-secondary-dark": "#A0A0A0",
        "text-muted-dark": "#A0AEC0",
        // Light Mode Colors
        light: {
          text: "#1A1A1A",
          background: "#FFFFFF",
          card: "#F8F8F8",
          border: "#E0E0E0",
          notification: "#FF3B30",
          "secondary-text": "#6E6E6E",
          "input-bg": "#F2F2F2",
        },

        // Dark Mode Colors
        dark: {
          text: "#F2F2F2",
          background: "#121212",
          card: "#1E1E1E",
          border: "#2C2C2C",
          notification: "#FF453A",
          "secondary-text": "#A0A0A0",
          "input-bg": "#2C2C2C",
        },

        // Common Colors
        common: {
          white: "#FFFFFF",
          black: "#000000",
          error: "#FF3B30",
          success: "#34C759",
          warning: "#FFCC00",
          info: "#007AFF",
        },
      },
    },
    plugins: [],
  },
};
