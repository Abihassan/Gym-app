// Mirrors tailwind.config.js colors. SVG fills/strokes and LinearGradient
// props can't consume Tailwind classes, so keep this in sync manually.
export const colors = {
  void: "#0A0A0C",
  ink: "#131316",
  ink2: "#1C1C21",
  line: "#2A2A30",
  bone: "#F3F2EF",
  mist: "#9C9BA5",
  smoke: "#6B6A75",
  volt: "#C9FF3F",
  plasma: "#7B6CFF",
  ember: "#FF5A4E",
};

// Named gradient pairs used across cards/rings, keyed by "mood"
export const gradients = {
  volt: ["#C9FF3F", "#7CCB1F"],
  plasma: ["#9C8CFF", "#5A46E8"],
  ember: ["#FF8A6B", "#FF3D2E"],
  dusk: ["#232228", "#0A0A0C"],
};
