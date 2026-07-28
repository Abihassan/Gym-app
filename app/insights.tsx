import React, { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { ChevronLeft, Trophy } from "lucide-react-native";
import { BarChart, LineChart } from "../src/components/Charts";
import MuscleMap from "../src/components/MuscleMap";
import { colors } from "../src/theme/colors";
import { useHistory } from "../src/context/AppDataProvider";
import { computePersonalRecords } from "../src/utils/prCalc";
import { muscleLoadMap, volumeInLastNDays } from "../src/utils/volumeCalc";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Insights() {
  const { history } = useHistory();

  const dailyVolume = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    return DAY_LABELS.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const next = new Date(d);
      next.setDate(d.getDate() + 1);
      const volume = history
        .filter((h) => {
          const t = new Date(h.date).getTime();
          return t >= d.getTime() && t < next.getTime();
        })
        .reduce((sum, h) => sum + h.totalVolume, 0);
      return { label, value: volume };
    });
  }, [history]);

  const weeklyTrend = useMemo(() => {
    const weeks = 8;
    const now = Date.now();
    return Array.from({ length: weeks }).map((_, i) => {
      const weeksAgo = weeks - 1 - i;
      const end = now - weeksAgo * 7 * 24 * 60 * 60 * 1000;
      const start = end - 7 * 24 * 60 * 60 * 1000;
      const value = history
        .filter((h) => {
          const t = new Date(h.date).getTime();
          return t >= start && t < end;
        })
        .reduce((sum, h) => sum + h.totalVolume, 0);
      return { label: weeksAgo === 0 ? "Now" : `-${weeksAgo}w`, value };
    });
  }, [history]);

  const records = useMemo(() => computePersonalRecords(history), [history]);
  const topRecords = useMemo(
    () => Object.values(records).sort((a, b) => b.estimated1RM.value - a.estimated1RM.value).slice(0, 6),
    [records]
  );

  const loadMap = useMemo(() => muscleLoadMap(history, 14), [history]);
  const repsThisWeek = useMemo(
    () => history.filter((h) => Date.now() - new Date(h.date).getTime() < 7 * 24 * 60 * 60 * 1000).reduce((s, h) => s + h.totalReps, 0),
    [history]
  );
  const volumeThisWeek = volumeInLastNDays(history, 7);

  return (
    <View className="flex-1 bg-void" style={{ paddingTop: 56 }}>
      <View className="flex-row items-center px-6 pb-4">
        <Pressable onPress={() => router.back()} className="w-10 h-10 rounded-full bg-ink2 border border-line items-center justify-center mr-4">
          <ChevronLeft size={18} color={colors.mist} />
        </Pressable>
        <Text className="text-bone font-display_medium text-lg">Insights</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="flex-row px-6 mb-6">
          <View className="flex-1 bg-ink2 border border-line rounded-2xl py-4 items-center mx-1">
            <Text className="text-bone font-display text-2xl">{repsThisWeek.toLocaleString()}</Text>
            <Text className="text-smoke font-body text-[10px] uppercase tracking-wider mt-1">Reps this week</Text>
          </View>
          <View className="flex-1 bg-ink2 border border-line rounded-2xl py-4 items-center mx-1">
            <Text className="text-bone font-display text-2xl">{volumeThisWeek.toLocaleString()}</Text>
            <Text className="text-smoke font-body text-[10px] uppercase tracking-wider mt-1">Lb this week</Text>
          </View>
        </View>

        <Section title="Daily Volume">
          <View className="items-center">
            <BarChart data={dailyVolume} />
          </View>
        </Section>

        <Section title="Weekly Trend">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <LineChart data={weeklyTrend} />
          </ScrollView>
        </Section>

        <Section title="Muscles Trained (14 days)">
          <View className="items-center">
            <MuscleMap intensities={loadMap} highlightColor={colors.plasma} width={120} showLabels />
          </View>
        </Section>

        <Section title="Personal Records">
          {topRecords.length === 0 ? (
            <Text className="text-smoke font-body text-sm">
              Log a few workouts and your heaviest lifts will show up here.
            </Text>
          ) : (
            topRecords.map((r) => (
              <View key={r.exerciseId} className="flex-row items-center justify-between py-3 border-b border-line">
                <View className="flex-row items-center flex-1">
                  <Trophy size={14} color={colors.volt} />
                  <Text numberOfLines={1} className="text-bone font-body_semibold text-sm ml-2 flex-1">
                    {r.exerciseName}
                  </Text>
                </View>
                <Text className="text-mist font-mono text-xs">
                  {r.maxWeight.value}lb×{r.maxWeight.reps} · ~{Math.round(r.estimated1RM.value)} 1RM
                </Text>
              </View>
            ))
          )}
        </Section>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="px-6 mb-8">
      <Text className="text-bone font-display_medium text-lg mb-4">{title}</Text>
      <View className="bg-ink2 border border-line rounded-3xl p-5">{children}</View>
    </View>
  );
}
