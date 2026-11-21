/** Edit the visual system and motion timings here; components should consume these tokens. */
export const theme = {
  colors: {
    background: "#0E0B09",
    foreground: "#F3E9DC",
    accent: "#E8A33D",
    secondary: "#C8662B",
    muted: "#A99A88",
    line: "rgba(243, 233, 220, 0.16)",
  },
  fonts: {
    english: "var(--font-merriweather)",
    display: "var(--font-merriweather)",
    body: "var(--font-merriweather)",
    labels: "var(--font-merriweather)",
  },
  motion: {
    smoothScrollLerp: 0.1,
    cursorFollowSpeed: 0.16,
    magneticStrength: 0.22,
    revealDuration: 0.8,
  },
} as const;
