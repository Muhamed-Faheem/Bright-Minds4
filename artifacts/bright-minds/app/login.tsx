import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type Role = "student" | "teacher" | "parent";

const ROLE_CONFIG: Record<Role, { label: string; emoji: string; color: string; hint: string; route: string }> = {
  student: { label: "Student", emoji: "👨‍🎓", color: "#6366F1", hint: "Try: ahmed / password123", route: "/student" },
  teacher: { label: "Teacher", emoji: "👩‍🏫", color: "#22C55E", hint: "Try: teacher / teacher123", route: "/teacher" },
  parent: { label: "Parent", emoji: "👨‍👩‍👦", color: "#F59E0B", hint: "Try: parent / parent123", route: "/parent" },
};

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useAuth();

  const [role, setRole] = useState<Role>("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cfg = ROLE_CONFIG[role];

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Please enter your username and password.");
      return;
    }
    setLoading(true);
    setError("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await login(username.trim(), password.trim());
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace(cfg.route as any);
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: topPt + 8, paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: cfg.color }]}>
            <Text style={styles.iconEmoji}>🎓</Text>
          </View>
          <Text style={[styles.appName, { color: cfg.color }]}>Abdul Ahad's School</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            Grade 4 · Class 4S · Learn. Grow. Shine! ✨
          </Text>
        </View>

        {/* Role Toggle */}
        <View style={[styles.toggleContainer, { backgroundColor: colors.secondary }]}>
          {(Object.keys(ROLE_CONFIG) as Role[]).map((r) => {
            const c = ROLE_CONFIG[r];
            const active = role === r;
            return (
              <Pressable
                key={r}
                onPress={() => { setRole(r); setError(""); setUsername(""); setPassword(""); }}
                style={[styles.toggleBtn, active && { backgroundColor: c.color }]}
              >
                <Text style={styles.toggleEmoji}>{c.emoji}</Text>
                <Text style={[styles.toggleText, { color: active ? "#fff" : colors.mutedForeground }]}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Login Card */}
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: cfg.color }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {cfg.emoji} {cfg.label} Login
          </Text>

          {/* Username */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Username</Text>
            <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="person-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Enter your username"
                placeholderTextColor={colors.mutedForeground}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>Password</Text>
            <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground }]}
                placeholder="Enter your password"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable onPress={() => setShowPassword((p) => !p)} style={styles.eyeBtn}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.mutedForeground} />
              </Pressable>
            </View>
          </View>

          {error ? (
            <View style={[styles.errorBanner, { backgroundColor: "#FEE2E2" }]}>
              <Ionicons name="alert-circle" size={16} color="#EF4444" />
              <Text style={[styles.errorText, { color: "#EF4444" }]}>{error}</Text>
            </View>
          ) : null}

          <Text style={[styles.demoHint, { color: colors.mutedForeground }]}>{cfg.hint}</Text>

          <Pressable
            onPress={handleLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.loginBtn,
              { backgroundColor: cfg.color },
              pressed && { opacity: 0.85 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginBtnText}>
                {role === "student" ? "Start Learning!" : role === "teacher" ? "Enter Portal" : "View Progress"}
              </Text>
            )}
          </Pressable>
        </View>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          Abdul Ahad's School — Grade 4S
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: { alignItems: "center", marginBottom: 28, marginTop: 8 },
  iconContainer: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: "center", justifyContent: "center",
    marginBottom: 12,
    shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  iconEmoji: { fontSize: 40 },
  appName: { fontSize: 26, fontFamily: "Inter_700Bold", letterSpacing: -0.5, textAlign: "center" },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4, textAlign: "center" },
  toggleContainer: {
    flexDirection: "row", borderRadius: 16, padding: 4, marginBottom: 20,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    alignItems: "center", gap: 3,
  },
  toggleEmoji: { fontSize: 18 },
  toggleText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  card: {
    borderRadius: 20, padding: 22,
    shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4,
    marginBottom: 20,
  },
  cardTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 20 },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, letterSpacing: 0.5, textTransform: "uppercase" },
  inputRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 50,
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  eyeBtn: { padding: 4 },
  errorBanner: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 8, padding: 10, marginBottom: 12,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  demoHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 16, textAlign: "center" },
  loginBtn: {
    borderRadius: 14, paddingVertical: 16, alignItems: "center",
    shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  loginBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  footer: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular" },
});
