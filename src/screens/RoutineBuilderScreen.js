import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2, X } from "lucide-react-native";
import PrimaryButton from "../components/PrimaryButton";
import { colors, gradients } from "../theme/colors";
import { getTemplates, upsertTemplate, deleteTemplate } from "../utils/storage";
import { DEFAULT_TEMPLATES } from "../data/templates";

const MOODS = ["volt", "plasma", "ember"];

function blankExercise() {
  return {
    id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "",
    targetSets: 3,
    targetReps: 10,
    targetWeight: 20,
  };
}

export default function RoutineBuilderScreen({ route, navigation }) {
  const editingId = route.params?.templateId;
  const [name, setName] = useState("");
  const [mood, setMood] = useState("volt");
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    (async () => {
      if (!editingId) return;
      const templates = await getTemplates(DEFAULT_TEMPLATES);
      const t = templates.find((tp) => tp.id === editingId);
      if (t) {
        setName(t.name);
        setMood(t.mood);
        setExercises(t.exercises);
      }
    })();
  }, [editingId]);

  const addExercise = () => setExercises((list) => [...list, blankExercise()]);

  const updateExercise = (id, patch) =>
    setExercises((list) => list.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const removeExercise = (id) =>
    setExercises((list) => list.filter((e) => e.id !== id));

  const move = (index, delta) => {
    const next = index + delta;
    if (next < 0 || next >= exercises.length) return;
    setExercises((list) => {
      const copy = [...list];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  };

  const canSave = name.trim().length > 0 && exercises.length > 0 &&
    exercises.every((e) => e.name.trim().length > 0);

  const save = async () => {
    if (!canSave) {
      Alert.alert("Almost there", "Give your routine a name and at least one named exercise.");
      return;
    }
    const template = {
      id: editingId || `custom-${Date.now()}`,
      name: name.trim(),
      mood,
      subtitle: `${exercises.length} exercises`,
      exercises: exercises.map((e) => ({
        ...e,
        targetSets: Number(e.targetSets) || 1,
        targetReps: Number(e.targetReps) || 1,
        targetWeight: Number(e.targetWeight) || 0,
      })),
    };
    await upsertTemplate(template);
    navigation.goBack();
  };

  const remove = () => {
    if (!editingId) return;
    Alert.alert("Delete routine?", `"${name}" will be removed permanently.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTemplate(editingId);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-void" edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <View className="flex-row items-center justify-between px-6 pt-2 pb-4">
          <Pressable
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-ink2 border border-line items-center justify-center"
          >
            <X size={18} color={colors.mist} />
          </Pressable>
          <Text className="text-bone font-display_medium text-lg">
            {editingId ? "Edit Routine" : "New Routine"}
          </Text>
          {editingId ? (
            <Pressable
              onPress={remove}
              className="w-10 h-10 rounded-full bg-ink2 border border-line items-center justify-center"
            >
              <Trash2 size={16} color={colors.ember} />
            </Pressable>
          ) : (
            <View className="w-10" />
          )}
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
          <View className="px-6">
            <Text className="text-smoke font-body text-xs uppercase tracking-wider mb-2">
              Routine name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Push Day"
              placeholderTextColor={colors.smoke}
              className="text-bone font-display text-2xl border-b border-line pb-3 mb-6"
            />

            <Text className="text-smoke font-body text-xs uppercase tracking-wider mb-3">
              Accent
            </Text>
            <View className="flex-row mb-8">
              {MOODS.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMood(m)}
                  style={{ backgroundColor: gradients[m][0] }}
                  className={`w-11 h-11 rounded-full mr-3 items-center justify-center ${
                    mood === m ? "border-2 border-bone" : ""
                  }`}
                />
              ))}
            </View>

            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-bone font-display_medium text-lg">Exercises</Text>
              <Pressable
                onPress={addExercise}
                className="flex-row items-center bg-ink2 border border-line px-3 py-2 rounded-full"
              >
                <Plus size={14} color={colors.bone} />
                <Text className="text-bone font-body_medium text-xs ml-1.5">Add</Text>
              </Pressable>
            </View>

            {exercises.length === 0 && (
              <View className="bg-ink2 border border-dashed border-line rounded-2xl py-8 items-center">
                <Text className="text-smoke font-body text-sm">
                  No exercises yet. Tap Add to build your flow.
                </Text>
              </View>
            )}

            {exercises.map((ex, i) => (
              <View key={ex.id} className="bg-ink2 border border-line rounded-2xl p-4 mb-3">
                <View className="flex-row items-center mb-3">
                  <View className="mr-2">
                    <Pressable onPress={() => move(i, -1)} disabled={i === 0} className={i === 0 ? "opacity-20" : ""}>
                      <ChevronUp size={16} color={colors.mist} />
                    </Pressable>
                    <Pressable onPress={() => move(i, 1)} disabled={i === exercises.length - 1} className={i === exercises.length - 1 ? "opacity-20" : ""}>
                      <ChevronDown size={16} color={colors.mist} />
                    </Pressable>
                  </View>
                  <GripVertical size={16} color={colors.smoke} />
                  <TextInput
                    value={ex.name}
                    onChangeText={(v) => updateExercise(ex.id, { name: v })}
                    placeholder="Exercise name"
                    placeholderTextColor={colors.smoke}
                    className="text-bone font-body_semibold text-base flex-1 ml-2"
                  />
                  <Pressable onPress={() => removeExercise(ex.id)}>
                    <Trash2 size={16} color={colors.ember} />
                  </Pressable>
                </View>

                <View className="flex-row">
                  <FieldStepper
                    label="Sets"
                    value={ex.targetSets}
                    onChange={(v) => updateExercise(ex.id, { targetSets: v })}
                  />
                  <FieldStepper
                    label="Reps"
                    value={ex.targetReps}
                    onChange={(v) => updateExercise(ex.id, { targetReps: v })}
                  />
                  <FieldStepper
                    label="Weight (lb)"
                    value={ex.targetWeight}
                    step={5}
                    onChange={(v) => updateExercise(ex.id, { targetWeight: v })}
                  />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        <View className="px-6 pb-2">
          <PrimaryButton label="Save Routine" variant="volt" onPress={save} disabled={!canSave} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldStepper({ label, value, onChange, step = 1 }) {
  return (
    <View className="flex-1 items-center">
      <Text className="text-smoke font-body text-[10px] uppercase tracking-wider mb-1.5">
        {label}
      </Text>
      <View className="flex-row items-center">
        <Pressable
          onPress={() => onChange(Math.max(0, Number(value) - step))}
          className="w-7 h-7 rounded-full bg-ink items-center justify-center"
        >
          <Text className="text-bone font-body_semibold">–</Text>
        </Pressable>
        <Text className="text-bone font-body_semibold text-sm w-10 text-center">{value}</Text>
        <Pressable
          onPress={() => onChange(Number(value) + step)}
          className="w-7 h-7 rounded-full bg-ink items-center justify-center"
        >
          <Text className="text-bone font-body_semibold">+</Text>
        </Pressable>
      </View>
    </View>
  );
}
