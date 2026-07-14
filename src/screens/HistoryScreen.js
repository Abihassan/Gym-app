import React, { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { TrendingUp, Weight, CalendarDays } from "lucide-react-native";
import MonthCalendar from "../components/MonthCalendar";
import HistoryCard from "../components/HistoryCard";
import { colors } from "../theme/colors";
import { getHistory } from "../utils/storage";
import { isoDay } from "../utils/dateUtils";

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);

  useFocusEffect(
    useCallback(() => {
      getHistory().then(setHistory);
    }, [])
  );

  const historyIsoDates = history.map((w) => isoDay(new Date(w.date)));
  const totalVolume = history.reduce((sum, w) => sum + w.totalVolume, 0);
  const totalWorkouts = history.length;
  const uniqueDays = new Set(historyIsoDates).size;

  return (
    <SafeAreaView className="flex-1 bg-void" edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="px-6 pt-4 pb-2">
          <Text className="text-bone font-display text-3xl">History</Text>
          <Text className="text-mist font-body text-sm mt-1">Every rep, remembered.</Text>
        </View>

        {/* Summary stats */}
        <View className="flex-row px-6 mt-6 mb-6">
          <SummaryStat
            icon={<CalendarDays size={16} color={colors.volt} />}
            value={uniqueDays}
            label="days trained"
          />
          <SummaryStat
            icon={<TrendingUp size={16} color={colors.plasma} />}
            value={totalWorkouts}
            label="workouts"
          />
          <SummaryStat
            icon={<Weight size={16} color={colors.ember} />}
            value={`${Math.round(totalVolume / 1000)}k`}
            label="lb lifted"
          />
        </View>

        <View className="px-6 mb-8">
          <MonthCalendar historyIsoDates={historyIsoDates} />
        </View>

        <View className="px-6">
          <Text className="text-bone font-display_medium text-xl mb-4">Recent Workouts</Text>
          {history.length === 0 ? (
            <View className="bg-ink2 border border-dashed border-line rounded-3xl py-10 items-center">
              <Text className="text-smoke font-body text-sm">
                No workouts logged yet. Finish one to see it here.
              </Text>
            </View>
          ) : (
            history.map((entry) => <HistoryCard key={entry.id} entry={entry} />)
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryStat({ icon, value, label }) {
  return (
    <View className="flex-1 bg-ink2 border border-line rounded-2xl py-4 items-center mx-1">
      {icon}
      <Text className="text-bone font-display text-xl mt-2">{value}</Text>
      <Text className="text-smoke font-body text-[10px] uppercase tracking-wider mt-0.5">
        {label}
      </Text>
    </View>
  );
}
