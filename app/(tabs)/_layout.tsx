import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Redirect, Tabs } from "expo-router";
import { CalendarDays, Home } from "lucide-react-native";
import { colors } from "../../src/theme/colors";
import { storage } from "../../src/storage/storage";

export default function TabsLayout() {
  // No separate app/index.tsx exists — per Expo Router's own guidance, when
  // the first screen should be a tab group, that group's own index.tsx is
  // what resolves "/", and this layout is the right place to gate it.
  const [onboarded, setOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    storage.getOnboarded().then(setOnboarded);
  }, []);

  if (onboarded === null) {
    return <View style={{ flex: 1, backgroundColor: colors.void }} />;
  }
  if (!onboarded) {
    return <Redirect href="/onboarding" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.ink,
          borderTopColor: colors.line,
          borderTopWidth: 1,
          height: 84,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontFamily: "Inter_500Medium" },
        tabBarActiveTintColor: colors.volt,
        tabBarInactiveTintColor: colors.smoke,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home", tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
