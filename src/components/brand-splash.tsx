import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { C } from "@/lib/theme";

const LOGO = 168;
const REVEAL = 196;

/**
 * Circular reveal: the finished mark opens from the centre, then the owner
 * wordmark settles underneath. This suits a round logo better than a stroke draw
 * or a liquid fill, and it hands off cleanly from the native splash.
 */
export function BrandSplash({
  ready,
  onDone,
}: {
  ready: boolean;
  onDone: () => void;
}) {
  const reveal = useSharedValue(12);
  const word = useSharedValue(0);
  const fade = useSharedValue(1);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    reveal.value = withTiming(REVEAL, { duration: 920, easing: Easing.out(Easing.cubic) });
    word.value = withDelay(520, withTiming(1, { duration: 420, easing: Easing.out(Easing.quad) }));
    const timer = setTimeout(() => setOpened(true), 1100);
    return () => clearTimeout(timer);
  }, [reveal, word]);

  useEffect(() => {
    if (!opened || !ready) return;
    fade.value = withTiming(0, { duration: 360, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished) scheduleOnRN(onDone);
    });
  }, [fade, onDone, opened, ready]);

  const circleStyle = useAnimatedStyle(() => ({
    width: reveal.value,
    height: reveal.value,
    borderRadius: reveal.value / 2,
  }));

  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.value,
    transform: [{ translateY: (1 - word.value) * 8 }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
  }));

  return (
    <Animated.View
      pointerEvents="auto"
      style={[styles.overlay, overlayStyle]}
      onLayout={() => {
        void SplashScreen.hideAsync();
      }}
    >
      <View style={styles.stage}>
        <Animated.View style={[styles.reveal, circleStyle]}>
          <Image
            source={require("@/assets/images/volosync-mark.png")}
            style={styles.logo}
            contentFit="contain"
          />
        </Animated.View>
        <Animated.View style={[styles.wordBlock, wordStyle]}>
          <Text style={styles.word}>VoloSync</Text>
          <Text style={styles.owner}>Owner</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  stage: { alignItems: "center", justifyContent: "center" },
  reveal: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { width: LOGO, height: LOGO },
  wordBlock: { alignItems: "center", marginTop: 18 },
  word: {
    color: C.text,
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  owner: {
    marginTop: 4,
    color: C.cyan,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 3.2,
    textTransform: "uppercase",
  },
});
