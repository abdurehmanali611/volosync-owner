import { LinearGradient } from "expo-linear-gradient";
import type { Href } from "expo-router";
import { TabList, TabSlot, TabTrigger, Tabs } from "expo-router/ui";
import { Building, ChartColumn, LayoutDashboard, Store } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type Stops } from "@/components/kit";
import { C, G, radius } from "@/lib/theme";

const TABS: {
  name: string;
  href: Href;
  label: string;
  icon: typeof LayoutDashboard;
  stops: Stops;
  tint: string;
}[] = [
  { name: "index", href: "/", label: "Pulse", icon: LayoutDashboard, stops: G.hero, tint: "#C4B5FD" },
  { name: "reports", href: "/reports", label: "Reports", icon: ChartColumn, stops: G.revenue, tint: "#6EE7B7" },
  { name: "branches", href: "/branches", label: "Branches", icon: Building, stops: G.branch, tint: "#F0ABFC" },
  { name: "company", href: "/company", label: "Company", icon: Store, stops: G.stock, tint: "#FCD34D" },
];

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.bar, { bottom: Math.max(insets.bottom, 8) + 8 }])}>
          <LinearGradient
            colors={["#182240", "#0C1222"] as const}
            style={StyleSheet.absoluteFill}
          />
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton label={tab.label} icon={tab.icon} stops={tab.stops} tint={tab.tint} />
            </TabTrigger>
          ))}
        </View>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  label,
  icon,
  stops,
  tint,
  isFocused,
  onPress,
  onLongPress,
}: {
  label: string;
  icon: typeof LayoutDashboard;
  stops: Stops;
  tint: string;
  isFocused?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  const active = Boolean(isFocused);
  const Icon = icon;
  const color = active ? C.white : tint;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      {active ? (
        <LinearGradient
          colors={stops}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.pill}
        >
          <Icon size={20} color={color} strokeWidth={2.4} />
          <Text style={styles.activeLabel} numberOfLines={1}>
            {label}
          </Text>
        </LinearGradient>
      ) : (
        <View style={styles.idle}>
          <Icon size={20} color={color} strokeWidth={2.4} />
          <Text style={[styles.idleLabel, { color: tint }]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: { height: "100%" },
  bar: {
    position: "absolute",
    left: 14,
    right: 14,
    flexDirection: "row",
    gap: 4,
    padding: 7,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 18,
  },
  item: { flex: 1, alignItems: "center" },
  pressed: { opacity: 0.78 },
  pill: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    width: "100%",
    height: 52,
    borderRadius: radius.md,
  },
  activeLabel: { color: C.white, fontSize: 11, fontWeight: "800", letterSpacing: -0.1 },
  idle: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    width: "100%",
    height: 52,
  },
  idleLabel: { fontSize: 11, fontWeight: "800" },
});
