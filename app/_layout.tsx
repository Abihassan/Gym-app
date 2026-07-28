import "../global.css";
import React from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk";
import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import { AppDataProvider } from "../src/context/AppDataProvider";
import { PendingSelectionProvider } from "../src/context/PendingSelectionContext";
import { colors } from "../src/theme/colors";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    JetBrainsMono_500Medium,
  });

  // AppDataProvider blocks its own children until its boot-time storage read
  // resolves, so the Stack below effectively waits on both fonts and data.
  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.void }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppDataProvider>
          <PendingSelectionProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.void } }}>
              <Stack.Screen name="onboarding/index" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="routine/[id]/edit" options={{ presentation: "modal" }} />
              <Stack.Screen name="exercise/add" options={{ presentation: "modal" }} />
              <Stack.Screen name="workout/active" options={{ presentation: "fullScreenModal", animation: "slide_from_bottom" }} />
              <Stack.Screen name="insights" options={{ animation: "slide_from_right" }} />
              <Stack.Screen name="achievements" options={{ animation: "slide_from_right" }} />
            </Stack>
          </PendingSelectionProvider>
        </AppDataProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
