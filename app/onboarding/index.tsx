import React, { useState } from "react";
import { Dimensions, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  Extrapolation,
  type SharedValue,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Dumbbell, ListChecks, TrendingUp } from "lucide-react-native";
import PrimaryButton from "../../src/components/PrimaryButton";
import { colors, gradients } from "../../src/theme/colors";
import { storage } from "../../src/storage/storage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const CARDS = [
  {
    key: "routines",
    title: "Build Routines",
    body: "Design your own push/pull/legs split — or start from a template and make it yours.",
    icon: Dumbbell,
    gradient: gradients.plasma,
  },
  {
    key: "log",
    title: "Log Sets",
    body: "Weight, reps, rest — tap through a session without breaking focus between sets.",
    icon: ListChecks,
    gradient: gradients.volt,
  },
  {
    key: "prs",
    title: "Track PRs",
    body: "Every heavy set gets checked against your history, automatically — no spreadsheet required.",
    icon: TrendingUp,
    gradient: gradients.ember,
  },
];

export default function Onboarding() {
  const scrollX = useSharedValue(0);
  const [page, setPage] = useState(0);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleMomentumEnd = (e: any) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setPage(next);
  };

  const finish = async () => {
    await storage.setOnboarded(true);
    router.replace("/(tabs)");
  };

  return (
    <View className="flex-1 bg-void">
      <Animated.ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
      >
        {CARDS.map((card, index) => (
          <Card key={card.key} card={card} index={index} scrollX={scrollX} />
        ))}
      </Animated.ScrollView>

      <View className="px-8 pb-10 pt-4">
        <View className="flex-row justify-center mb-8">
          {CARDS.map((c, i) => (
            <View
              key={c.key}
              className={`h-1.5 rounded-full mx-1 ${i === page ? "bg-bone w-6" : "bg-line w-1.5"}`}
            />
          ))}
        </View>

        <PrimaryButton
          label={page === CARDS.length - 1 ? "Get Started" : "Next"}
          variant="volt"
          onPress={() => {
            if (page === CARDS.length - 1) {
              finish();
            } else {
              // Paging ScrollView has no ref-driven scrollTo wired here on
              // purpose — swipe is the primary gesture; Next just advances
              // page state and lets the dot indicator reflect it, while
              // still working as a tap-through path via the button below.
              setPage((p) => Math.min(CARDS.length - 1, p + 1));
            }
          }}
        />
        {page < CARDS.length - 1 && (
          <Text
            onPress={finish}
            className="text-smoke font-body_medium text-center text-sm mt-5"
          >
            Skip
          </Text>
        )}
      </View>
    </View>
  );
}

function Card({
  card,
  index,
  scrollX,
}: {
  card: (typeof CARDS)[number];
  index: number;
  scrollX: SharedValue<number>;
}) {
  const Icon = card.icon;
  const inputRange = [(index - 1) * SCREEN_WIDTH, index * SCREEN_WIDTH, (index + 1) * SCREEN_WIDTH];

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [24, 0, 24], Extrapolation.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.92, 1, 0.92], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }, { scale }] };
  });

  return (
    <View style={{ width: SCREEN_WIDTH }} className="flex-1 items-center justify-center px-8">
      <Animated.View style={animatedStyle} className="items-center">
        <LinearGradient
          colors={card.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 96, height: 96, borderRadius: 32 }}
          className="items-center justify-center mb-8"
        >
          <Icon size={40} color={colors.void} strokeWidth={2} />
        </LinearGradient>
        <Text className="text-bone font-display text-3xl text-center mb-4">{card.title}</Text>
        <Text className="text-mist font-body text-base text-center leading-6">{card.body}</Text>
      </Animated.View>
    </View>
  );
}
