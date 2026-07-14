import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { colors } from "../theme/colors";
import { monthGrid } from "../utils/dateUtils";

const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTH_LABEL_FORMAT = { month: "long", year: "numeric" };

export default function MonthCalendar({ historyIsoDates }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const cells = monthGrid(cursor.year, cursor.month, historyIsoDates);
  const label = new Date(cursor.year, cursor.month, 1).toLocaleDateString(
    "en-US",
    MONTH_LABEL_FORMAT
  );

  const shift = (delta) => {
    let month = cursor.month + delta;
    let year = cursor.year;
    if (month < 0) {
      month = 11;
      year -= 1;
    } else if (month > 11) {
      month = 0;
      year += 1;
    }
    setCursor({ year, month });
  };

  return (
    <View className="bg-ink2 border border-line rounded-3xl p-5">
      <View className="flex-row items-center justify-between mb-5">
        <Pressable
          onPress={() => shift(-1)}
          className="w-8 h-8 rounded-full bg-ink items-center justify-center"
        >
          <ChevronLeft size={16} color={colors.mist} />
        </Pressable>
        <Text className="text-bone font-display_medium text-base">{label}</Text>
        <Pressable
          onPress={() => shift(1)}
          className="w-8 h-8 rounded-full bg-ink items-center justify-center"
        >
          <ChevronRight size={16} color={colors.mist} />
        </Pressable>
      </View>

      <View className="flex-row mb-2">
        {WEEKDAY_LABELS.map((l, i) => (
          <View key={`${l}-${i}`} style={{ width: `${100 / 7}%` }} className="items-center">
            <Text className="text-smoke font-body text-[11px]">{l}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {cells.map((cell, i) => (
          <View key={i} style={{ width: `${100 / 7}%` }} className="items-center mb-2">
            {cell ? (
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  cell.trained ? "bg-volt" : cell.isToday ? "border border-line" : ""
                }`}
              >
                <Text
                  className={`font-body_medium text-xs ${
                    cell.trained ? "text-void" : "text-mist"
                  }`}
                >
                  {cell.dayNum}
                </Text>
              </View>
            ) : (
              <View className="w-8 h-8" />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
