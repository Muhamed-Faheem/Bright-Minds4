import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert, FlatList, Keyboard, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Student, AVATAR_OPTIONS } from "@/data/seedData";

function genId() { return "s_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

export default function AdminStudentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { adminResetPassword } = useAuth();
  const { students, homework, addStudent, removeStudent, updateStudent, grades } = useData();

  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const usernameRef = useRef<TextInput>(null);
  const [password, setPassword] = useState("password123");
  const [isIslamic, setIsIslamic] = useState(false);
  const [avatar, setAvatar] = useState("🧑");
  const [gradeVal, setGradeVal] = useState("4");
  const [classVal, setClassVal] = useState("4S");

  const [resetTarget, setResetTarget] = useState<Student | null>(null);
  const [resetPw, setResetPw] = useState("");
  const [resetPw2, setResetPw2] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const resetPw2Ref = useRef<TextInput>(null);

  const closeResetModal = () => { setResetTarget(null); setResetPw(""); setResetPw2(""); setResetError(""); setResetSuccess(false); };

  const handleResetPassword = async () => {
    if (!resetTarget) return;
    setResetError("");
    if (resetPw.length < 4) { setResetError("Password must be at least 4 characters."); return; }
    if (resetPw !== resetPw2) { setResetError("Passwords do not match."); return; }
    const res = await adminResetPassword(resetTarget.username, resetPw);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setResetSuccess(true);
    } else {
      setResetError(res.message);
    }
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) || s.username.toLowerCase().includes(search.toLowerCase())
  );

  const classesForGrade = grades.find((g) => g.grade === gradeVal)?.classes ?? [];
  const closeForm = () => { setShowForm(false); setEditMode(false); };

  const handleSave = () => {
    if (!name.trim() || !username.trim()) { Alert.alert("Missing", "Name and username required."); return; }
    if (editMode && selectedStudent) {
      updateStudent({ ...selectedStudent, name: name.trim(), username: username.trim(), isIslamic, avatar, grade: gradeVal, class: classVal });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedStudent(null); closeForm();
      Alert.alert("Updated!", "Student updated.");
    } else {
      const newS: Student = {
        id: genId(), name: name.trim(), username: username.trim(), password, role: "student",
        grade: gradeVal, class: classVal, isIslamic, points: 0, avatar, badges: [], rank: students.length + 1, approved: true,
      };
      addStudent(newS);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      closeForm();
      Alert.alert("Added!", `${newS.name} added to Class ${classVal}.`);
    }
    setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setGradeVal("4"); setClassVal("4S");
  };

  const openEdit = (s: Student) => {
    setSelectedStudent(s); setEditMode(true);
    setName(s.name); setUsername(s.username); setIsIslamic(s.isIslamic); setAvatar(s.avatar);
    setGradeVal(s.grade ?? "4"); setClassVal(s.class ?? "4S");
    setShowForm(true);
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.foreground }]}>Students 👨‍🎓</Text>
              <Pressable onPress={() => { setEditMode(false); setSelectedStudent(null); setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setGradeVal("4"); setClassVal("4S"); setShowForm(true); }}
                style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={16} color={colors.mutedForeground} />
              <TextInput style={[styles.searchInput, { color: colors.foreground }]} placeholder="Search..." placeholderTextColor={colors.mutedForeground} value={search} onChangeText={setSearch} />
            </View>
            <Text style={[styles.countText, { color: colors.mutedForeground }]}>{filtered.length} students</Text>
          </>
        }
        renderItem={({ item }) => {
          const hwDone = homework.filter((hw) => hw.submissions.some((s) => s.studentId === item.id)).length;
          return (
            <View style={[styles.studentCard, { backgroundColor: colors.card }]}>
              <Text style={styles.avatar}>{item.avatar}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.studentName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>@{item.username} · G{item.grade} {item.class} · ⭐{item.points}</Text>
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>{hwDone}/{homework.length} hw · {item.isIslamic ? "Islamic" : "General"}</Text>
              </View>
              <Pressable onPress={() => openEdit(item)} style={[styles.iconBtn, { backgroundColor: colors.sky + "22" }]}>
                <Ionicons name="create-outline" size={15} color={colors.sky} />
              </Pressable>
              <Pressable onPress={() => { setResetTarget(item); setResetPw(""); setResetPw2(""); }} style={[styles.iconBtn, { backgroundColor: "#F59E0B22" }]}>
                <Ionicons name="key-outline" size={15} color="#F59E0B" />
              </Pressable>
              {deletingId === item.id ? (
                <>
                  <Pressable onPress={() => setDeletingId(null)} style={[styles.iconBtn, { backgroundColor: colors.muted }]}>
                    <Ionicons name="close" size={15} color={colors.mutedForeground} />
                  </Pressable>
                  <Pressable onPress={() => { removeStudent(item.id); setSelectedStudent(null); setDeletingId(null); }} style={[styles.iconBtn, { backgroundColor: "#EF4444" }]}>
                    <Ionicons name="checkmark" size={15} color="#fff" />
                  </Pressable>
                </>
              ) : (
                <Pressable onPress={() => setDeletingId(item.id)} style={[styles.iconBtn, { backgroundColor: "#EF444418" }]}>
                  <Ionicons name="trash-outline" size={15} color="#EF4444" />
                </Pressable>
              )}
            </View>
          );
        }}
        ListEmptyComponent={<View style={styles.emptyState}><Ionicons name="people-outline" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No students found</Text></View>}
      />

      {/* Reset Password Modal */}
      <Modal visible={!!resetTarget} animationType="slide" transparent onRequestClose={closeResetModal}>
        <Pressable style={styles.overlay} onPress={closeResetModal}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>🔑 Reset Password</Text>
            {resetSuccess ? (
              <>
                <View style={{ backgroundColor: "#F0FDF4", borderRadius: 14, padding: 20, alignItems: "center", marginVertical: 12 }}>
                  <Text style={{ fontSize: 36, marginBottom: 8 }}>✅</Text>
                  <Text style={{ color: "#16A34A", fontFamily: "Inter_700Bold", fontSize: 15, textAlign: "center" }}>Password reset!</Text>
                  <Text style={{ color: "#16A34A", fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", marginTop: 4 }}>
                    {resetTarget?.name} can now log in with the new password.
                  </Text>
                </View>
                <Pressable onPress={closeResetModal} style={[styles.submitBtn, { backgroundColor: "#22C55E" }]}>
                  <Text style={styles.submitBtnText}>Done</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={{ color: colors.mutedForeground, fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16 }}>
                  Set a new password for {resetTarget?.name} (@{resetTarget?.username})
                </Text>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>NEW PASSWORD</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="New password (min 4 chars)" placeholderTextColor={colors.mutedForeground}
                  value={resetPw} onChangeText={(t) => { setResetPw(t); setResetError(""); }} secureTextEntry autoCapitalize="none"
                  returnKeyType="next" onSubmitEditing={() => resetPw2Ref.current?.focus()} />
                <Text style={[styles.label, { color: colors.mutedForeground }]}>CONFIRM PASSWORD</Text>
                <TextInput
                  ref={resetPw2Ref}
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Repeat new password" placeholderTextColor={colors.mutedForeground}
                  value={resetPw2} onChangeText={(t) => { setResetPw2(t); setResetError(""); }} secureTextEntry autoCapitalize="none"
                  returnKeyType="done" onSubmitEditing={handleResetPassword} />
                {resetError ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FEE2E2", borderRadius: 8, padding: 10, marginBottom: 4 }}>
                    <Ionicons name="alert-circle" size={14} color="#EF4444" />
                    <Text style={{ color: "#EF4444", fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 }}>{resetError}</Text>
                  </View>
                ) : null}
                <Pressable onPress={handleResetPassword} style={[styles.submitBtn, { backgroundColor: "#F59E0B" }]}>
                  <Text style={styles.submitBtnText}>Reset Password</Text>
                </Pressable>
                <Pressable onPress={closeResetModal} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showForm} animationType="slide" transparent onRequestClose={closeForm}>
        <Pressable style={styles.overlay} onPress={closeForm}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editMode ? "Edit Student" : "Add Student"}</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOpt, { backgroundColor: avatar === a ? "#EF4444" + "33" : colors.muted, borderColor: avatar === a ? "#EF4444" : "transparent" }]}>
                    <Text style={{ fontSize: 22 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>FULL NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Student name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} returnKeyType="next" onSubmitEditing={() => usernameRef.current?.focus()} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput ref={usernameRef} style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>GRADE</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                {grades.map((g) => (
                  <Pressable key={g.grade} onPress={() => { setGradeVal(g.grade); setClassVal(g.classes[0] ?? ""); }}
                    style={[styles.gradeChip, { backgroundColor: gradeVal === g.grade ? "#EF4444" : colors.muted }]}>
                    <Text style={[styles.gradeChipTxt, { color: gradeVal === g.grade ? "#fff" : colors.mutedForeground }]}>Grade {g.grade}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>CLASS</Text>
              <View style={styles.classRow}>
                {classesForGrade.map((c) => (
                  <Pressable key={c} onPress={() => setClassVal(c)} style={[styles.classChip, { backgroundColor: classVal === c ? "#EF4444" : colors.muted }]}>
                    <Text style={[styles.classChipText, { color: classVal === c ? "#fff" : colors.mutedForeground }]}>{c}</Text>
                  </Pressable>
                ))}
                {classesForGrade.length === 0 && <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>No classes for this grade</Text>}
              </View>

              <Pressable onPress={() => setIsIslamic((p) => !p)} style={[styles.toggleRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Islamic Studies student?</Text>
                <View style={[styles.toggleSwitch, { backgroundColor: isIslamic ? "#10B981" : colors.border }]}>
                  <View style={[styles.toggleThumb, { transform: [{ translateX: isIslamic ? 20 : 2 }] }]} />
                </View>
              </Pressable>

              <Pressable onPress={handleSave} style={[styles.submitBtn, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.submitBtnText}>{editMode ? "Save Changes" : "Add Student"}</Text>
              </Pressable>
              <Pressable onPress={closeForm} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 44, marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  countText: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },
  studentCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, gap: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  avatar: { fontSize: 28 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  iconBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  gradeChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  gradeChipTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  classRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarOpt: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 2 },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, padding: 14, marginTop: 8 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
});
