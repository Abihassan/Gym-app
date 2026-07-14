import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, ChevronRight, Square, X } from "lucide-react-native";
import SetRow from "../components/SetRow";
import RestTimer from "../components/RestTimer";
import PrimaryButton from "../components/PrimaryButton";
import { colors, gradients } from "../theme/colors";
import { getTemplates, addWorkoutToHistory } from "../utils/storage";
import { DEFAULT_TEMPLATES } from "../data/templates";
import { formatClock } from "../utils/dateUtils";

function buildSession(template) {
  return {
    templateId: template.id,
    routineName: template.name,
    mood: template.mood,
    startedAt: Date.now(),
    exercises: template.exercises.map((ex) => ({
      id: ex.id,
      name: ex.name,
      sets: Array.from({ length: ex.targetSets }).map(() => ({
        weight: ex.targetWeight,
        reps: ex.targetReps,
        completed: false,
      })),
    })),
  };
}

export default function ActiveWorkoutScreen({ route, navigation }) {
  const { templateId } = route.params || {};
  const [session, setSession] = useState(null);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [restVisible, setRestVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    (async () => {
      const templates = await getTemplates(DEFAULT_TEMPLATES);
      const template = templates.find((t) => t.id === templateId) || templates[0];
      if (template) setSession(buildSession(template));
    })();
  }, [templateId]);

  useEffect(() => {
    if (!session) return;
    const iv = setInterval(() => {
      setElapsed(Math.floor((Date.now() - session.startedAt) / 1000));
    }, 1000);
    return () => clearInterval(iv);
  }, [session]);

  const exercise = session?.exercises[exerciseIndex];
  const grad = gradients[session?.mood] || gradients.plasma;

  const totalSets = useMemo(
    () => session?.exercises.reduce((sum, e) => sum + e.sets.length, 0) ?? 0,
    [session]
  );
  const completedSets = useMemo(
    () =>
      session?.exercises.reduce(
        (sum, e) => sum + e.sets.filter((s) => s.completed).length,
        0
      ) ?? 0,
    [session]
  );

  if (!session || !exercise) {
    return (
      <SafeAreaView className="flex-1 bg-void items-center justify-center">
        <Text className="text-mist font-body">Loading session…</Text>
      </SafeAreaView>
    );
  }

  const updateSet = (setIdx, nextSet) => {
    setSession((s) => {
      const exercises = [...s.exercises];
      const sets = [...exercises[exerciseIndex].sets];
      sets[setIdx] = nextSet;
      exercises[exerciseIndex] = { ...exercises[exerciseIndex], sets };
      return { ...s, exercises };
    });
  };

  const toggleComplete = (setIdx) => {
    const set = exercise.sets[setIdx];
    const willComplete = !set.completed;
    updateSet(setIdx, { ...set, completed: willComplete });
    if (willComplete) setRestVisible(true);
  };

  const goToExercise = (delta) => {
    const next = exerciseIndex + delta;
    if (next < 0 || next >= session.exercises.length) return;
    setExerciseIndex(next);
  };

  const confirmQuit = () => {
    Alert.alert("Quit workout?", "Your progress on this session will be lost.", [
      { text: "Keep going", style: "cancel" },
      { text: "Quit", style: "destructive", onPress: () => navigation.goBack() },
    ]);
  };

  const finishWorkout = async () => {
    const totalVolume = session.exercises.reduce(
      (sum, e) =>
        sum +
        e.sets
          .filter((s) => s.completed)
          .reduce((s2, set) => s2 + Number(set.weight || 0) * Number(set.reps || 0), 0),
      0
    );
    const entry = {
      id: `w-${Date.now()}`,
      date: new Date().toISOString(),
      routineName: session.routineName,
      mood: session.mood,
      durationSec: elapsed,
      totalVolume,
      exercises: session.exercises.map((e) => ({
        name: e.name,
        sets: e.sets.filter((s) => s.completed).length,
      })),
    };
    await addWorkoutToHistory(entry);
    navigation.navigate("Tabs", { screen: "History", params: { justFinished: true } });
  };

  return (
    <SafeAreaView className="flex-1 bg-void" edges={["top"]}>
      {/* Top bar */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-4">
        <Pressable
          onPress={confirmQuit}
          className="w-10 h-10 rounded-full bg-ink2 border border-line items-center justify-center"
        >
          <X size={18} color={colors.mist} />
        </Pressable>
        <View className="items-center">
          <Text className="text-mist font-body text-xs uppercase tracking-wider">
            {session.routineName}
          </Text>
          <Text className="text-bone font-mono text-base mt-0.5">{formatClock(elapsed)}</Text>
        </View>
        <View
          style={{ backgroundColor: grad[0] }}
          className="w-10 h-10 rounded-full items-center justify-center"
        >
          <Text className="text-void font-body_semibold text-xs">
            {completedSets}/{totalSets}
          </Text>
        </View>
      </View>

      {/* Exercise nav */}
      <View className="flex-row items-center justify-between px-6 mb-2">
        <Pressable
          onPress={() => goToExercise(-1)}
          disabled={exerciseIndex === 0}
          className={exerciseIndex === 0 ? "opacity-30" : ""}
        >
          <ChevronLeft size={22} color={colors.mist} />
        </Pressable>
        <Text className="text-smoke font-body text-xs">
          Exercise {exerciseIndex + 1} of {session.exercises.length}
        </Text>
        <Pressable
          onPress={() => goToExercise(1)}
          disabled={exerciseIndex === session.exercises.length - 1}
          className={exerciseIndex === session.exercises.length - 1 ? "opacity-30" : ""}
        >
          <ChevronRight size={22} color={colors.mist} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View className="px-6 mt-4 mb-6">
          <Text className="text-bone font-display text-4xl leading-tight">{exercise.name}</Text>
        </View>

        <View className="px-6">
          <View className="flex-row px-4 mb-2">
            <Text className="text-smoke font-body text-xs w-8">SET</Text>
            <Text className="text-smoke font-body text-xs flex-1 text-center">WEIGHT</Text>
            <Text className="text-smoke font-body text-xs flex-1 text-center">REPS</Text>
            <Text className="text-smoke font-body text-xs w-9 text-center">✓</Text>
          </View>
          {exercise.sets.map((set, i) => (
            <SetRow
              key={i}
              index={i}
              set={set}
              onChange={(next) => updateSet(i, next)}
              onToggleComplete={() => toggleComplete(i)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Footer actions */}
      <View className="px-6 pb-2">
        {exerciseIndex === session.exercises.length - 1 ? (
          <PrimaryButton
            label="Finish Workout"
            variant="volt"
            icon={<Square size={16} color={colors.void} fill={colors.void} />}
            onPress={finishWorkout}
          />
        ) : (
          <PrimaryButton
            label="Next Exercise"
            variant="plasma"
            icon={<ChevronRight size={18} color={colors.void} />}
            onPress={() => goToExercise(1)}
          />
        )}
      </View>

      <RestTimer
        visible={restVisible}
        durationSec={90}
        onClose={() => setRestVisible(false)}
      />
    </SafeAreaView>
  );
}
