import React from "react";
import { View } from "react-native";

/**
 * Flat "glass" surface: ink2 fill + hairline border + soft top highlight.
 * No blur (keeps it cheap and consistent across iOS/Android), the elevation
 * illusion comes from the border + subtle background step vs. `void`.
 */
export default function GlassCard({ children, className = "", style }) {
  return (
    <View
      className={`bg-ink2 border border-line rounded-3xl ${className}`}
      style={[{ overflow: "hidden" }, style]}
    >
      {children}
    </View>
  );
}
