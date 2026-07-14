/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.js", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Base surfaces
        void: "#0A0A0C",       // page background — near-black, not pure black
        ink: "#131316",        // card surface
        ink2: "#1C1C21",       // elevated card / input surface
        line: "#2A2A30",       // hairline borders

        // Text
        bone: "#F3F2EF",       // primary text — warm off-white, not clinical
        mist: "#9C9BA5",       // secondary text
        smoke: "#6B6A75",      // tertiary / disabled

        // Signature accent trio (see design plan)
        volt: "#C9FF3F",       // acid lime — primary energy accent
        plasma: "#7B6CFF",     // electric violet — secondary / focus
        ember: "#FF5A4E",      // coral-red — effort / intensity / rest timer
      },
      fontFamily: {
        display: ["SpaceGrotesk_700Bold"],
        display_medium: ["SpaceGrotesk_500Medium"],
        body: ["Inter_400Regular"],
        body_medium: ["Inter_500Medium"],
        body_semibold: ["Inter_600SemiBold"],
        mono: ["JetBrainsMono_500Medium"],
      },
      borderRadius: {
        xl2: "28px",
      },
    },
  },
  plugins: [],
};
