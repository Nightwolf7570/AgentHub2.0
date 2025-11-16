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
        background: "var(--bg-primary)",
        foreground: "var(--text-primary)",
        neon: {
          pink: "#FF006E",
          cyan: "#00F5FF",
          green: "#39FF14",
          orange: "#FF4500",
        },
        text: {
          primary: "#E0E0E0",
          secondary: "#A0A0A0",
          muted: "#606060",
        },
        surface: {
          dark: "rgba(20, 10, 30, 0.8)",
          glass: "rgba(20, 10, 30, 0.6)",
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '1.5' }],
        'sm': ['14px', { lineHeight: '1.6' }],
        'base': ['16px', { lineHeight: '1.6' }],
        'lg': ['18px', { lineHeight: '1.6' }],
        'xl': ['20px', { lineHeight: '1.4' }],
        '2xl': ['24px', { lineHeight: '1.3' }],
        '3xl': ['30px', { lineHeight: '1.2' }],
        '4xl': ['36px', { lineHeight: '1.1' }],
        '5xl': ['48px', { lineHeight: '1.1' }],
      },
      letterSpacing: {
        wide: '0.05em',
        wider: '0.1em',
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-in": "slideIn 0.3s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px #FF006E, 0 0 10px #FF006E" },
          "100%": { boxShadow: "0 0 10px #FF006E, 0 0 20px #FF006E, 0 0 30px #FF006E" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(255, 0, 110, 0.3)" },
          "50%": { boxShadow: "0 0 20px rgba(255, 0, 110, 0.6), 0 0 30px rgba(255, 0, 110, 0.4)" },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glow-pink': '0 0 20px rgba(255, 0, 110, 0.3)',
        'glow-cyan': '0 0 20px rgba(0, 245, 255, 0.3)',
        'glow-green': '0 0 20px rgba(57, 255, 20, 0.3)',
        'glow-orange': '0 0 20px rgba(255, 69, 0, 0.3)',
      },
    },
  },
  plugins: [],
};
export default config;

