import React, { useEffect, useRef, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Plus, Minus, X } from "lucide-react-native";
import ProgressRing from "./ProgressRing";
import { colors } from "../theme/colors";
import { formatClock } from "../utils/dateUtils";

/**
 * visible: bool
 * durationSec: total countdown length, resets whenever it changes
 * onClose: called on skip/finish
 */
export default function RestTimer({ visible, durationSec = 90, onClose }) {
  const [remaining, setRemaining] = useState(durationSec);
  const [extended, setExtended] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (visible) {
      setRemaining(durationSec);
      setExtended(0);
    }
  }, [visible, durationSec]);

  useEffect(() => {
    if (!visible) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          onClose?.();
          return 0;
        }
        if (r <= 4) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, durationSec]);

  const total = durationSec + extended;
  const progress = total > 0 ? remaining / total : 0;

  const addTime = (sec) => {
    setExtended((e) => e + sec);
    setRemaining((r) => r + sec);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 bg-void/95 items-center justify-center px-8">
        <Pressable onPress={onClose} className="absolute top-16 right-8 w-10 h-10 rounded-full bg-ink2 items-center justify-center">
          <X size={18} color={colors.mist} />
        </Pressable>

        <Text className="text-mist font-body_medium text-sm uppercase tracking-[3px] mb-8">
          Rest
        </Text>

        <ProgressRing
          progress={progress}
          size={260}
          strokeWidth={16}
          gradientFrom={colors.ember}
          gradientTo={colors.plasma}
          gradientId="restRing"
        >
          <Text className="text-bone font-display text-6xl">{formatClock(remaining)}</Text>
        </ProgressRing>

        <View className="flex-row mt-10">
          <Pressable
            onPress={() => addTime(-15)}
            className="w-14 h-14 rounded-full bg-ink2 border border-line items-center justify-center mr-4"
          >
            <Minus size={20} color={colors.bone} />
          </Pressable>
          <Pressable
            onPress={() => addTime(15)}
            className="w-14 h-14 rounded-full bg-ink2 border border-line items-center justify-center"
          >
            <Plus size={20} color={colors.bone} />
          </Pressable>
        </View>

        <Pressable onPress={onClose} className="mt-10">
          <Text className="text-mist font-body_semibold text-sm">Skip rest</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
