import React from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Check } from "lucide-react-native";
import { colors } from "../theme/colors";

export default function SetRow({ index, set, onChange, onToggleComplete }) {
  return (
    <View
      className={`flex-row items-center py-3 px-4 rounded-2xl mb-2 border ${
        set.completed ? "bg-volt/10 border-volt/30" : "bg-ink border-line"
      }`}
    >
      <Text className="text-mist font-mono text-sm w-8">{index + 1}</Text>

      <View className="flex-1 flex-row items-center justify-center">
        <TextInput
          value={String(set.weight)}
          onChangeText={(v) => onChange({ ...set, weight: v.replace(/[^0-9.]/g, "") })}
          keyboardType="decimal-pad"
          className="text-bone font-body_semibold text-base w-14 text-center"
          selectTextOnFocus
        />
        <Text className="text-smoke font-body text-xs">lb</Text>
      </View>

      <View className="flex-1 flex-row items-center justify-center">
        <TextInput
          value={String(set.reps)}
          onChangeText={(v) => onChange({ ...set, reps: v.replace(/[^0-9]/g, "") })}
          keyboardType="number-pad"
          className="text-bone font-body_semibold text-base w-10 text-center"
          selectTextOnFocus
        />
        <Text className="text-smoke font-body text-xs">reps</Text>
      </View>

      <Pressable
        onPress={onToggleComplete}
        className={`w-9 h-9 rounded-full items-center justify-center ${
          set.completed ? "bg-volt" : "bg-ink2 border border-line"
        }`}
      >
        <Check size={16} color={set.completed ? colors.void : colors.smoke} strokeWidth={3} />
      </Pressable>
    </View>
  );
}
