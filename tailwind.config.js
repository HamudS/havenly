/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Unified Havenly Design System Colors
        primary: "#a8c2b5", // Sage green - calming, nurturing
        "primary-hover": "#97b3a4",
        "primary-light": "rgba(168, 194, 181, 0.1)",
        "primary-muted": "rgba(168, 194, 181, 0.2)",
        
        // Background colors
        "background-light": "#FAF9F7", // Warm white - main background
        "background-card": "#FFFFFF",
        "background-muted": "#f5f5f3",
        
        // Dark mode backgrounds
        "dark-bg": "#121212",
        "dark-card": "#1e1e1e",
        "dark-elevated": "#2a2a2a",
        "dark-border": "#3a3a3a",
        
        // Text colors
        "text-primary": "#4A4A4A", // Main text
        "text-secondary": "#757575", // Muted/secondary text
        "text-muted": "#9a9a9a", // Very muted text
        
        // Dark mode text
        "dark-text-primary": "#f5f5f5",
        "dark-text-secondary": "#a0a0a0",
        "dark-text-muted": "#707070",
        
        // Accent colors for different event types
        "accent-sleep": "#ebe7f3", // Soft lavender
        "accent-sleep-text": "#7d7293",
        "accent-feed": "#e5f2f3", // Soft teal
        "accent-feed-text": "#6e8579",
        "accent-cry": "#f5e8e8", // Soft pink
        "accent-cry-text": "#8c7979",
        
        // Dark mode accents
        "dark-accent-sleep": "#2d2a35",
        "dark-accent-feed": "#1e2d2a",
        "dark-accent-cry": "#2d2525",
        
        // UI colors
        border: "#e8e5e1",
        "border-light": "#f0ede9",
        
        // Legacy colors (for backward compatibility)
        sage: "#a8c2b5",
        "sage-hover": "#97b3a4",
        "secondary-sand": "#E6DDD3",
        "secondary-lavender": "#C3B5E5",
        "warm-white": "#FAF9F7",
        "text-main": "#4A4A4A",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        sans: ["Inter", "sans-serif"],
        inter: ["Inter", "sans-serif"],
        jakarta: ["Plus Jakarta Sans", "sans-serif"],
        manrope: ["Manrope", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "1rem",
        lg: "1.5rem",
        xl: "2rem",
        "2xl": "3rem",
        full: "9999px",
      },
      boxShadow: {
        soft: "0 20px 40px -10px rgba(168, 194, 181, 0.2)",
        card: "0 10px 30px -5px rgba(0, 0, 0, 0.03)",
        "card-soft": "0 2px 10px rgba(168, 194, 181, 0.1)",
        "dark-card": "0 10px 30px -5px rgba(0, 0, 0, 0.3)",
      },
      height: {
        "button-lg": "160px",
      },
      minHeight: {
        touch: "44px",
      },
    },
  },
  plugins: [],
};
