import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Field, Glyph } from "@/components/kit";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { C, G, radius, shadow, type Stops } from "@/lib/theme";

const APEX_URL = "https://www.apexsolutionhub.com";

const ink = {
  copy: "#D5DEF2",
  cyan: "#67E8F9",
  cyanSoft: "#A5F3FC",
  violet: "#C4B5FD",
  violetSoft: "#DDD6FE",
  amber: "#FCD34D",
  placeholderCyan: "#7DD3E8",
  placeholderViolet: "#B7A6E8",
};

export default function SignIn() {
  const { loginWith, notice } = useSession();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const passwordRef = useRef<TextInput>(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const message = failure || notice;
  const ready = Boolean(username.trim() && password);
  const wide = width >= 560;
  const compact = height < 740;

  function clearIssue() {
    if (failure) setFailure("");
    if (fields.username || fields.password || fields.message) setFields({});
  }

  async function submit() {
    if (busy) return;
    const nextFields: Record<string, string> = {};
    if (!username.trim()) nextFields.username = "Enter your username.";
    if (!password) nextFields.password = "Enter your password.";
    if (nextFields.username || nextFields.password) {
      setFields(nextFields);
      setFailure("");
      return;
    }

    setBusy(true);
    setFields({});
    setFailure("");
    try {
      await loginWith(username.trim(), password);
    } catch (error) {
      if (error instanceof ApiError) {
        setFields(error.fields);
        setFailure(error.fields.message ?? error.message);
      } else {
        setFailure("Could not sign you in. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#241454", "#10162E", C.bg] as Stops}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.orbA} />
      <View style={styles.orbB} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={[
            styles.content,
            {
              paddingTop: insets.top + (compact ? 8 : 16),
              paddingBottom: insets.bottom + (compact ? 8 : 14),
            },
          ]}
        >
          <View style={[styles.stage, wide && styles.stageWide]}>
            <View style={[styles.brandBlock, compact && styles.brandBlockCompact]}>
              <Image
                source={require("@/assets/images/volosync-mark.png")}
                style={[styles.logo, compact && styles.logoCompact]}
                contentFit="contain"
              />
              <Text style={styles.kicker}>Owner access</Text>
              <Text style={[styles.brand, compact && styles.brandCompact]}>
                <Text style={styles.brandName}>VoloSync</Text>
                <Text style={styles.brandRole}> Owner</Text>
              </Text>
              {compact ? null : (
                <Text style={styles.tagline}>
                  The <Text style={styles.taglineCyan}>wholesale company</Text>, in one{" "}
                  <Text style={styles.taglineViolet}>owner view</Text>.
                </Text>
              )}
            </View>

            <View style={[styles.card, shadow("#000000", 0.45)]}>
              <LinearGradient
                colors={["rgba(34,211,238,0.18)", "rgba(139,92,246,0.06)", "transparent"] as Stops}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardWash}
              />
              <LinearGradient
                colors={[C.cyan, C.violet, "transparent"] as Stops}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cardRule}
              />

              <View style={[styles.cardHead, compact && styles.cardHeadCompact]}>
                <Text style={styles.cardTitle}>Sign in</Text>
                {compact ? null : (
                  <Text style={styles.cardSub}>
                    Use the <Text style={styles.cardSubAccent}>owner account</Text> issued for your
                    company.
                  </Text>
                )}
              </View>

              <View style={[styles.form, compact && styles.formCompact]}>
                {message ? (
                  <View style={styles.alert}>
                    <Glyph name="warn" size={15} color={C.rose} />
                    <Text style={styles.alertText} numberOfLines={2}>
                      {message}
                    </Text>
                  </View>
                ) : null}

                <Field
                  label="Username"
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    clearIssue();
                  }}
                  placeholder="owner"
                  icon="person"
                  labelColor={ink.cyanSoft}
                  placeholderColor={ink.placeholderCyan}
                  iconColor={ink.cyan}
                  autoCapitalize="none"
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  blurOnSubmit={false}
                  autoFocus={Platform.OS === "web"}
                  error={fields.username}
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
                <Field
                  label="Password"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    clearIssue();
                  }}
                  placeholder="Your password"
                  icon="lock"
                  labelColor={ink.violet}
                  placeholderColor={ink.placeholderViolet}
                  iconColor={ink.violet}
                  secure
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="go"
                  inputRef={passwordRef}
                  error={fields.password}
                  onSubmitEditing={submit}
                />

                <Button
                  label={busy ? "Signing in" : "Sign in"}
                  icon="chevron"
                  onPress={submit}
                  loading={busy}
                  disabled={!ready}
                  stops={G.hero}
                />
              </View>
            </View>

            <View style={[styles.footer, compact && styles.footerCompact]}>
              <Text style={styles.footerLead}>Powered by</Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Apex Solution"
                onPress={() => void Linking.openURL(APEX_URL)}
                hitSlop={8}
              >
                <Text style={styles.apexLink}>Apex Solution</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 22, justifyContent: "center" },
  stage: { width: "100%", alignSelf: "center" },
  stageWide: { maxWidth: 440 },
  orbA: {
    position: "absolute",
    top: -80,
    left: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(34,211,238,0.14)",
  },
  orbB: {
    position: "absolute",
    bottom: 40,
    right: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(139,92,246,0.16)",
  },
  brandBlock: { alignItems: "center", marginBottom: 22 },
  brandBlockCompact: { marginBottom: 14 },
  logo: { width: 84, height: 84, marginBottom: 14 },
  logoCompact: { width: 64, height: 64, marginBottom: 10 },
  kicker: {
    color: ink.cyan,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  brand: {
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: -0.8,
    textAlign: "center",
    marginTop: 8,
  },
  brandName: { color: ink.cyanSoft },
  brandRole: { color: ink.violet },
  brandCompact: { fontSize: 24, marginTop: 6 },
  tagline: {
    color: ink.copy,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 280,
  },
  taglineCyan: { color: ink.cyan, fontWeight: "700" },
  taglineViolet: { color: ink.violet, fontWeight: "700" },
  card: {
    overflow: "hidden",
    backgroundColor: "rgba(16,23,40,0.94)",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  cardWash: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  cardRule: { height: 2, width: "100%" },
  cardHead: { alignItems: "center", paddingHorizontal: 20, paddingTop: 18, paddingBottom: 4 },
  cardHeadCompact: { paddingTop: 14, paddingBottom: 2 },
  cardTitle: {
    color: ink.cyanSoft,
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: -0.4,
    textAlign: "center",
  },
  cardSub: { color: ink.copy, fontSize: 13, lineHeight: 19, marginTop: 6, textAlign: "center" },
  cardSubAccent: { color: ink.cyan, fontWeight: "700" },
  form: { gap: 16, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18 },
  formCompact: { gap: 12, paddingTop: 12, paddingBottom: 14 },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(251,113,133,0.12)",
    borderWidth: 1,
    borderColor: "rgba(251,113,133,0.4)",
    borderRadius: radius.sm,
    padding: 10,
  },
  alertText: { color: "#FDA4AF", fontSize: 12.5, fontWeight: "700", flex: 1, lineHeight: 17 },
  footer: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  footerCompact: { marginTop: 14 },
  footerLead: { color: ink.violetSoft, fontSize: 12.5, fontWeight: "600" },
  apexLink: {
    color: ink.amber,
    fontSize: 13,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
});
