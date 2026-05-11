import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, TextInput as TI, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type Role = "student" | "teacher" | "parent" | "admin";

const ROLE_CONFIG: Record<Role, { label: string; emoji: string; color: string; hint: string; route: string }> = {
  student: { label: "Student", emoji: "👨‍🎓", color: "#6366F1", hint: "Try: abdul / password123", route: "/student" },
  teacher: { label: "Teacher", emoji: "👩‍🏫", color: "#22C55E", hint: "Try: teacher / teacher123", route: "/teacher" },
  parent:  { label: "Parent",  emoji: "👨‍👩‍👦", color: "#F59E0B", hint: "Try: parent / parent123",  route: "/parent" },
  admin:   { label: "Admin",   emoji: "👨‍💼", color: "#EF4444", hint: "Try: admin / admin123",   route: "/admin" },
};

const RECOVERY_PIN = "959202";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, resetAdminToDefault } = useAuth();
  const [role, setRole] = useState<Role>("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cfg = ROLE_CONFIG[role];
  const passwordRef = useRef<TI>(null);

  const [iconTapCount, setIconTapCount] = useState(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryPin, setRecoveryPin] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const [recoverySuccess, setRecoverySuccess] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) { setError("Please enter your username and password."); return; }
    setLoading(true); setError("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await login(username.trim(), password.trim());
    setLoading(false);
    if (!result.success) { setError(result.message); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace(cfg.route as any);
  };

  const handleIconTap = () => {
    const newCount = iconTapCount + 1;
    setIconTapCount(newCount);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    if (newCount >= 5) {
      setIconTapCount(0);
      setRecoveryPin(""); setRecoveryError(""); setRecoverySuccess(false);
      setShowRecovery(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      return;
    }
    tapTimerRef.current = setTimeout(() => setIconTapCount(0), 2000);
  };

  const handleRecovery = async () => {
    if (recoveryPin === RECOVERY_PIN) {
      await resetAdminToDefault();
      setRecoverySuccess(true);
      setRecoveryError("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setRecoveryError("Incorrect PIN. Try again.");
      setRecoveryPin("");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);

  return (
    <>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={handleIconTap}>
              <View style={[styles.iconContainer, { backgroundColor: cfg.color }]}>
                <Text style={styles.iconEmoji}>🎓</Text>
                <View style={styles.sparkle1}><Text style={{ fontSize: 12 }}>✨</Text></View>
              </View>
            </Pressable>
            <Text style={[styles.appName, { color: cfg.color }]}>Abdul's Bright Minds</Text>
            <View style={[styles.schoolBadge, { backgroundColor: cfg.color + "18", borderColor: cfg.color + "44" }]}>
              <Text style={[styles.schoolName, { color: cfg.color }]}>🏫 Gems OOD School</Text>
            </View>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>Grade 4 · Class 4S · Learn. Grow. Shine! ✨</Text>
          </View>

          {/* Role Toggle */}
          <View style={[styles.toggleContainer, { backgroundColor: colors.secondary }]}>
            {(Object.keys(ROLE_CONFIG) as Role[]).map((r) => {
              const c = ROLE_CONFIG[r];
              const active = role === r;
              return (
                <Pressable key={r} onPress={() => { setRole(r); setError(""); setUsername(""); setPassword(""); }}
                  style={[styles.toggleBtn, active && { backgroundColor: c.color }]}>
                  <Text style={styles.toggleEmoji}>{c.emoji}</Text>
                  <Text style={[styles.toggleText, { color: active ? "#fff" : colors.mutedForeground }]}>{c.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Card */}
          <View style={[styles.card, { backgroundColor: colors.card, shadowColor: cfg.color }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>{cfg.emoji} {cfg.label} Login</Text>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Username</Text>
              <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Ionicons name="person-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
                <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Enter your username"
                  placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername}
                  autoCapitalize="none" autoCorrect={false}
                  returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>Password</Text>
              <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
                <TextInput ref={passwordRef} style={[styles.input, { color: colors.foreground }]} placeholder="Enter your password"
                  placeholderTextColor={colors.mutedForeground} value={password} onChangeText={setPassword}
                  secureTextEntry={!showPassword} autoCapitalize="none"
                  returnKeyType="done" onSubmitEditing={handleLogin} />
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

            <Pressable onPress={handleLogin} disabled={loading}
              style={({ pressed }) => [styles.loginBtn, { backgroundColor: cfg.color }, pressed && { opacity: 0.85 }]}>
              {loading ? <ActivityIndicator color="#fff" /> : (
                <Text style={styles.loginBtnText}>
                  {role === "student" ? "Start Learning! 🚀" : role === "teacher" ? "Enter Portal 📋" : role === "admin" ? "Admin Panel 🔐" : "View Progress 📊"}
                </Text>
              )}
            </Pressable>
          </View>

          <Pressable onPress={() => router.push("/register" as any)} style={styles.registerRow}>
            <Ionicons name="person-add-outline" size={14} color={colors.primary} />
            <Text style={[styles.registerText, { color: colors.primary }]}>New? Register here — pending admin approval</Text>
          </Pressable>

          <View style={styles.footerRow}>
            <Text style={[styles.footer, { color: colors.mutedForeground }]}>Abdul's Bright Minds · Gems OOD School</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Master Recovery PIN Modal */}
      <Modal visible={showRecovery} animationType="fade" transparent onRequestClose={() => setShowRecovery(false)}>
        <Pressable style={styles.recoveryOverlay} onPress={() => { if (!recoverySuccess) setShowRecovery(false); }}>
          <Pressable style={[styles.recoveryCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <Text style={{ fontSize: 36, textAlign: "center", marginBottom: 8 }}>🔐</Text>
            <Text style={[styles.recoveryTitle, { color: colors.foreground }]}>Master Recovery</Text>
            {recoverySuccess ? (
              <>
                <View style={{ backgroundColor: "#F0FDF4", borderRadius: 12, padding: 16, marginVertical: 12 }}>
                  <Text style={{ color: "#16A34A", fontFamily: "Inter_600SemiBold", fontSize: 14, textAlign: "center" }}>
                    ✅ Admin password has been reset to:{"\n"}
                    <Text style={{ fontFamily: "Inter_700Bold", fontSize: 16 }}>admin123</Text>
                  </Text>
                </View>
                <Pressable onPress={() => { setShowRecovery(false); setRole("admin"); }}
                  style={[styles.recoveryBtn, { backgroundColor: "#EF4444" }]}>
                  <Text style={styles.recoveryBtnTxt}>Go to Admin Login</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 16 }}>
                  Enter the master PIN to reset admin password back to default.
                </Text>
                <View style={[styles.pinRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Ionicons name="keypad-outline" size={18} color={colors.mutedForeground} style={{ marginRight: 8 }} />
                  <TextInput
                    style={[styles.pinInput, { color: colors.foreground }]}
                    placeholder="Enter master PIN"
                    placeholderTextColor={colors.mutedForeground}
                    value={recoveryPin} onChangeText={setRecoveryPin}
                    keyboardType="number-pad" secureTextEntry maxLength={6}
                    returnKeyType="done" onSubmitEditing={handleRecovery}
                  />
                </View>
                {recoveryError ? (
                  <Text style={{ color: "#EF4444", fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "center", marginTop: 8 }}>{recoveryError}</Text>
                ) : null}
                <Pressable onPress={handleRecovery} style={[styles.recoveryBtn, { backgroundColor: "#EF4444", marginTop: 16 }]}>
                  <Text style={styles.recoveryBtnTxt}>Confirm Reset</Text>
                </Pressable>
                <Pressable onPress={() => setShowRecovery(false)} style={[styles.recoveryBtn, { backgroundColor: colors.muted, marginTop: 8 }]}>
                  <Text style={[styles.recoveryBtnTxt, { color: colors.mutedForeground }]}>Cancel</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", marginBottom: 20, marginTop: 8 },
  iconContainer: { width: 88, height: 88, borderRadius: 26, alignItems: "center", justifyContent: "center", marginBottom: 12, shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  iconEmoji: { fontSize: 44 },
  sparkle1: { position: "absolute", top: 4, right: 6 },
  appName: { fontSize: 28, fontFamily: "Inter_700Bold", letterSpacing: -0.5, textAlign: "center" },
  schoolBadge: { flexDirection: "row", alignItems: "center", borderRadius: 20, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 6, marginTop: 8 },
  schoolName: { fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 0.2 },
  tagline: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 6, textAlign: "center" },
  toggleContainer: { flexDirection: "row", borderRadius: 16, padding: 4, marginBottom: 20 },
  toggleBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: "center", gap: 2 },
  toggleEmoji: { fontSize: 16 },
  toggleText: { fontSize: 9, fontFamily: "Inter_600SemiBold" },
  card: { borderRadius: 20, padding: 22, shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 4, marginBottom: 16 },
  cardTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 20 },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, letterSpacing: 0.5, textTransform: "uppercase" },
  inputRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 50 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular" },
  eyeBtn: { padding: 4 },
  errorBanner: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 8, padding: 10, marginBottom: 12 },
  errorText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  demoHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 16, textAlign: "center" },
  loginBtn: { borderRadius: 14, paddingVertical: 16, alignItems: "center", shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 4 },
  loginBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  registerRow: { flexDirection: "row", alignItems: "center", gap: 6, justifyContent: "center", marginBottom: 12 },
  registerText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  footerRow: { alignItems: "center", gap: 2 },
  footer: { textAlign: "center", fontSize: 12, fontFamily: "Inter_400Regular" },
  recoveryOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "center", alignItems: "center", padding: 24 },
  recoveryCard: { width: "100%", borderRadius: 24, padding: 28 },
  recoveryTitle: { fontSize: 20, fontFamily: "Inter_700Bold", textAlign: "center", marginBottom: 6 },
  pinRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, height: 52 },
  pinInput: { flex: 1, fontSize: 22, fontFamily: "Inter_700Bold", letterSpacing: 8 },
  recoveryBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  recoveryBtnTxt: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 15 },
});
