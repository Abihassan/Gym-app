import React from "react";
import { Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { gradients } from "../theme/colors";

/**
 * variant: "volt" | "plasma" | "ember" | "ghost"
 */
export default function PrimaryButton({
  label,
  onPress,
  icon,
  variant = "volt",
  size = "lg", // "lg" | "md"
  disabled = false,
  className = "",
}) {
  const isGhost = variant === "ghost";
  const colorsPair = gradients[variant] || gradients.volt;
  const padY = size === "lg" ? "py-4" : "py-3";

  const handlePress = () => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPress?.();
  };

  if (isGhost) {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        className={`${padY} rounded-2xl border border-line items-center justify-center flex-row ${className} ${
          disabled ? "opacity-40" : ""
        }`}
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}
      >
        {icon}
        <Text className="text-bone font-body_semibold text-base ml-2">{label}</Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      className={`rounded-2xl overflow-hidden ${className} ${disabled ? "opacity-40" : ""}`}
    >
      {({ pressed }) => (
        <LinearGradient
          colors={colorsPair}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ transform: [{ scale: pressed ? 0.98 : 1 }] }}
          className={`${padY} items-center justify-center flex-row`}
        >
          {icon}
          <Text className="text-void font-body_semibold text-base ml-2">{label}</Text>
        </LinearGradient>
      )}
    </Pressable>
  );
}
