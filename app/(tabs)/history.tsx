import React, { useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { CalendarDays, TrendingUp, Weight } from "lucide-react-native";
import MonthCalendar from "../../src/components/MonthCalendar";
import MuscleMap, { fullIntensity } from "../../src/components/MuscleMap";
import { colors } from "../../src/theme/colors";
import { useHistory } from "../../src/context/AppDataProvider";
import { isoDay } from "../../src/utils/dateUtils";
import { volumeByIsoDate } from "../../src/utils/volumeCalc";
import { muscleLabel } from "../../src/data/muscles";
import type { MuscleGroup } from "../../src/types";

export default function HistoryScreen() {
  const { history } = useHistory();
  const [selectedIso, setSelectedIso] = useState<string | null>(() =>
    history.length ? isoDay(new Date(history[0].date)) : isoDay()
  );

  const volumeMap = useMemo(() => volumeByIsoDate(history), [history]);
  const totalVolume = history.reduce((sum, w) => sum + w.totalVolume, 0);
  const totalWorkouts = history.length;
  const uniqueDays = new Set(history.map((w) => isoDay(new Date(w.date)))).size;

  const selectedEntries = useMemo(
    () => (selectedIso ? history.filter((h) => isoDay(new Date(h.date)) === selectedIso) : []),
    [history, selectedIso]
  );

  const selectedMuscles = useMemo(() => {
    const set = new Set<string>();
    selectedEntries.forEach((e) => e.musclesTrained.forEach((m) => set.add(m)));
    return Array.from(set) as MuscleGroup[];
  }, [selectedEntries]);

  return (
    <View className="flex-1 bg-void">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 56, paddingBottom: 40 }}>
        <View className="px-6 pb-2">
          <Text className="text-bone font-display text-3xl">History</Text>
          <Text className="text-mist font-body text-sm mt-1">Every rep, remembered.</Text>
        </View>

        <View className="flex-row px-6 mt-6 mb-6">
          <SummaryStat icon={<CalendarDays size={16} color={colors.volt} />} value={`${uniqueDays}`} label="days trained" />
          <SummaryStat icon={<TrendingUp size={16} color={colors.plasma} />} value={`${totalWorkouts}`} label="workouts" />
          <SummaryStat icon={<Weight size={16} color={colors.ember} />} value={`${Math.round(totalVolume / 1000)}k`} label="lb lifted" />
        </View>

        <View className="px-6 mb-6">
          <MonthCalendar
            volumeByIsoDate={volumeMap}
            selectedIso={selectedIso}
            onSelectDay={setSelectedIso}
          />
        </View>

        {selectedIso && (
          <View className="px-6">
            <Text className="text-bone font-display_medium text-xl mb-4">
              {new Date(selectedIso).toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>

            {selectedEntries.length === 0 ? (
              <View className="bg-ink2 border border-dashed border-line rounded-3xl py-10 items-center">
                <Text className="text-smoke font-body text-sm">No workout logged this day.</Text>
              </View>
            ) : (
              selectedEntries.map((entry) => (
                <View key={entry.id} className="bg-ink2 border border-line rounded-3xl p-5 mb-4">
                  <Text className="text-bone font-display text-2xl mb-1">{entry.routineName}</Text>
                  <Text className="text-mist font-body text-xs mb-4">
                    {entry.totalSets} sets · {entry.totalVolume.toLocaleString()} lb volume
                  </Text>

                  <MuscleMap intensities={fullIntensity(entry.musclesTrained)} width={110} showLabels />

                  <View className="flex-row flex-wrap mt-4">
                    {entry.musclesTrained.map((m) => (
                      <View key={m} className="bg-ink border border-line rounded-full px-3 py-1 mr-2 mb-2">
                        <Text className="text-mist font-body_medium text-[11px]">{muscleLabel(m)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function SummaryStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View className="flex-1 bg-ink2 border border-line rounded-2xl py-4 items-center mx-1">
      {icon}
      <Text className="text-bone font-display text-xl mt-2">{value}</Text>
      <Text className="text-smoke font-body text-[10px] uppercase tracking-wider mt-0.5">{label}</Text>
    </View>
  );
}
