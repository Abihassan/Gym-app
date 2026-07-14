import React, { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Flame, Play, Plus } from "lucide-react-native";
import ProgressRing from "../components/ProgressRing";
import RoutineCard from "../components/RoutineCard";
import PrimaryButton from "../components/PrimaryButton";
import WeekStrip from "../components/WeekStrip";
import { colors } from "../theme/colors";
import { greetingForHour, currentWeekDays, isoDay } from "../utils/dateUtils";
import { getHistory, getTemplates, getDailyGoalMinutes } from "../utils/storage";
import { DEFAULT_TEMPLATES } from "../data/templates";

export default function DashboardScreen({ navigation }) {
  const [history, setHistory] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [goalMinutes, setGoalMinutes] = useState(45);

  const load = useCallback(async () => {
    const [h, t, g] = await Promise.all([
      getHistory(),
      getTemplates(DEFAULT_TEMPLATES),
      getDailyGoalMinutes(),
    ]);
    setHistory(h);
    setTemplates(t);
    setGoalMinutes(g);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const todayIso = isoDay();
  const todaysWorkouts = history.filter((w) => isoDay(new Date(w.date)) === todayIso);
  const minutesToday = Math.round(
    todaysWorkouts.reduce((sum, w) => sum + w.durationSec, 0) / 60
  );
  const progress = goalMinutes > 0 ? minutesToday / goalMinutes : 0;
  const historyIsoDates = history.map((w) => isoDay(new Date(w.date)));
  const weekDays = currentWeekDays(historyIsoDates);

  const streak = computeStreak(historyIsoDates);

  return (
    <SafeAreaView className="flex-1 bg-void" edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Header */}
        <View className="px-6 pt-4 pb-2 flex-row items-center justify-between">
          <View>
            <Text className="text-mist font-body text-sm mb-1">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </Text>
            <Text className="text-bone font-display text-3xl">{greetingForHour()}</Text>
          </View>
          <View className="flex-row items-center bg-ink2 border border-line px-3 py-2 rounded-full">
            <Flame size={16} color={colors.ember} />
            <Text className="text-bone font-body_semibold text-sm ml-1.5">{streak}</Text>
          </View>
        </View>

        {/* Week strip */}
        <View className="px-6 mt-6">
          <WeekStrip days={weekDays} />
        </View>

        {/* Progress ring card */}
        <View className="px-6 mt-8 items-center">
          <ProgressRing progress={progress} size={220} strokeWidth={16} gradientId="dashRing">
            <Text className="text-bone font-display text-5xl">{minutesToday}</Text>
            <Text className="text-mist font-body text-sm mt-1">of {goalMinutes} min goal</Text>
          </ProgressRing>

          <PrimaryButton
            label="Quick Start"
            variant="volt"
            size="lg"
            icon={<Play size={18} color={colors.void} fill={colors.void} />}
            onPress={() => navigation.navigate("ActiveWorkout", { templateId: templates[0]?.id })}
            className="mt-8 w-full"
          />
        </View>

        {/* Favorite routines */}
        <View className="mt-10">
          <View className="flex-row items-center justify-between px-6 mb-4">
            <Text className="text-bone font-display_medium text-xl">Your Routines</Text>
            <PrimaryButton
              label="New"
              variant="ghost"
              size="md"
              icon={<Plus size={16} color={colors.bone} />}
              onPress={() => navigation.navigate("RoutineBuilder")}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 24, paddingRight: 8 }}
          >
            {templates.map((routine) => (
              <RoutineCard
                key={routine.id}
                routine={routine}
                onPress={() =>
                  navigation.navigate("ActiveWorkout", { templateId: routine.id })
                }
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function computeStreak(isoDates) {
  const set = new Set(isoDates);
  let streak = 0;
  let cursor = new Date();
  while (set.has(isoDay(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
