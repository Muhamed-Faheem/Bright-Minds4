import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { RegistrationRequest, SUBJECTS } from "@/data/seedData";

function genId() { return "reg_" + Date.now().toString() + Math.random().toString(36).substr(2, 9); }

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addRegistration, customSubjects, grades } = useData();
  const allSubjects = [...SUBJECTS, ...customSubjects];

  const [role, setRole] = useState<"student" | "teacher">("student");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isIslamic, setIsIslamic] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [gradeVal, setGradeVal] = useState(() => grades[0]?.grade ?? "4");
  const [classVal, setClassVal] = useState(() => grades[0]?.classes[0] ?? "4S");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const classesForGrade = grades.find((g) => g.grade === gradeVal)?.classes ?? [];

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);

  const handleRegister = () => {
    if (loading || submitted) return;
    if (!name.trim() || !username.trim() || !password.trim()) {
      Alert.alert("Missing Info", "Please fill in all required fields.");
      return;
    }
    if (password.length < 6) { Alert.alert("Weak Password", "Password must be at least 6 characters."); return; }
    setLoading(true);
    setSubmitted(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const req: RegistrationRequest = {
      id: genId(), name: name.trim(), username: username.trim().toLowerCase(), password,
      role, grade: gradeVal, class: classVal, isIslamic: role === "student" ? isIslamic : undefined,
      subject: role === "teacher" ? subject : undefined,
      status: "pending", createdAt: new Date().toISOString(),
    };
    addRegistration(req);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace("/login");
    Alert.alert(
      "Registration Submitted! 🎉",
      "Your request has been sent to the admin for approval. You can log in once your account is approved."
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: insets.bottom + 32, paddingHorizontal: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          <Text style={[styles.backText, { color: colors.foreground }]}>Back to Login</Text>
        </Pressable>

        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.iconEmoji}>📝</Text>
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Register</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Submit your details — the admin will review and approve your account.
          </Text>
        </View>

        {/* Role Toggle */}
        <View style={[styles.roleRow, { backgroundColor: colors.secondary }]}>
          <Pressable onPress={() => setRole("student")} style={[styles.roleBtn, role === "student" && { backgroundColor: colors.primary }]}>
            <Text style={styles.roleEmoji}>👨‍🎓</Text>
            <Text style={[styles.roleText, { color: role === "student" ? "#fff" : colors.mutedForeground }]}>Student</Text>
          </Pressable>
          <Pressable onPress={() => setRole("teacher")} style={[styles.roleBtn, role === "teacher" && { backgroundColor: colors.green }]}>
            <Text style={styles.roleEmoji}>👩‍🏫</Text>
            <Text style={[styles.roleText, { color: role === "teacher" ? "#fff" : colors.mutedForeground }]}>Teacher</Text>
          </Pressable>
        </View>

        {/* Form */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.mutedForeground }]}>FULL NAME *</Text>
          <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Ionicons name="person-outline" size={16} color={colors.mutedForeground} style={styles.icon} />
            <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Your full name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} />
          </View>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME *</Text>
          <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Ionicons name="at-outline" size={16} color={colors.mutedForeground} style={styles.icon} />
            <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Choose a username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" />
          </View>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>PASSWORD *</Text>
          <View style={[styles.inputRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.mutedForeground} style={styles.icon} />
            <TextInput style={[styles.input, { color: colors.foreground }]} placeholder="Min 6 characters" placeholderTextColor={colors.mutedForeground} value={password} onChangeText={setPassword} secureTextEntry />
          </View>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>GRADE</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            {grades.map((g) => (
              <Pressable key={g.grade} onPress={() => { setGradeVal(g.grade); setClassVal(g.classes[0] ?? ""); }}
                style={[styles.classChip, { backgroundColor: gradeVal === g.grade ? colors.primary : colors.muted }]}>
                <Text style={[styles.classChipText, { color: gradeVal === g.grade ? "#fff" : colors.mutedForeground }]}>Grade {g.grade}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>DIVISION</Text>
          {classesForGrade.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              {classesForGrade.map((c) => (
                <Pressable key={c} onPress={() => setClassVal(c)} style={[styles.classChip, { backgroundColor: classVal === c ? colors.primary : colors.muted }]}>
                  <Text style={[styles.classChipText, { color: classVal === c ? "#fff" : colors.mutedForeground }]}>{c}</Text>
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={[{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 8 }]}>No divisions for this grade</Text>
          )}

          {role === "student" && (
            <Pressable onPress={() => setIsIslamic((p) => !p)} style={[styles.toggleRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <View>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Islamic Studies student?</Text>
                <Text style={[styles.toggleSub, { color: colors.mutedForeground }]}>Will have access to Islamic Studies quizzes</Text>
              </View>
              <View style={[styles.toggleSwitch, { backgroundColor: isIslamic ? "#10B981" : colors.border }]}>
                <View style={[styles.toggleThumb, { transform: [{ translateX: isIslamic ? 20 : 2 }] }]} />
              </View>
            </Pressable>
          )}

          {role === "teacher" && (
            <>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT *</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                {allSubjects.map((s) => (
                  <Pressable key={s} onPress={() => setSubject(s)} style={[styles.subjectChip, { backgroundColor: subject === s ? colors.green : colors.muted }]}>
                    <Text style={[styles.subjectChipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Pressable onPress={handleRegister} disabled={loading}
            style={({ pressed }) => [styles.submitBtn, { backgroundColor: role === "student" ? colors.primary : colors.green }, pressed && { opacity: 0.85 }]}>
            <Ionicons name="send-outline" size={18} color="#fff" />
            <Text style={styles.submitBtnText}>Submit Registration Request</Text>
          </Pressable>
        </View>

        <View style={[styles.noteCard, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}>
          <Ionicons name="information-circle" size={18} color={colors.warning} />
          <Text style={[styles.noteText, { color: colors.foreground }]}>
            Your request will be reviewed by the school admin. Once approved, you can log in with your credentials.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backBtn: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  header: { alignItems: "center", marginBottom: 24 },
  iconContainer: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  iconEmoji: { fontSize: 36 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 6, textAlign: "center", lineHeight: 20 },
  roleRow: { flexDirection: "row", borderRadius: 16, padding: 4, marginBottom: 20 },
  roleBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", gap: 4 },
  roleEmoji: { fontSize: 20 },
  roleText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  card: { borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5, textTransform: "uppercase" },
  inputRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 48, marginBottom: 4 },
  icon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  classRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, padding: 14, marginTop: 8 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggleSub: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  subjectChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  subjectChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 16, marginTop: 20 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  noteCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 12, borderWidth: 1.5, padding: 14 },
  noteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
