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
import { Teacher, AVATAR_OPTIONS, SUBJECTS } from "@/data/seedData";

function genId() { return "t_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

export default function AdminTeachersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { adminResetPassword } = useAuth();
  const { teachers, addTeacher, removeTeacher, updateTeacher, grades, customSubjects, addCustomSubject } = useData();
  const allSubjects = [...SUBJECTS, ...customSubjects];
  const [newSubjectInput, setNewSubjectInput] = useState("");

  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const usernameRef = useRef<TextInput>(null);
  const [password, setPassword] = useState("teacher123");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [gradeVal, setGradeVal] = useState("4");
  const [classVal, setClassVal] = useState("4S");
  const [avatar, setAvatar] = useState("👩‍🏫");

  const [resetTarget, setResetTarget] = useState<Teacher | null>(null);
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

  const TEACHER_AVATARS = ["👩‍🏫", "👨‍🏫", "🧑‍🏫", "👩‍💻", "👨‍💻", "👩‍🔬", "👨‍🔬", "🧑‍🎓", ...AVATAR_OPTIONS.slice(0, 10)];
  const classesForGrade = grades.find((g) => g.grade === gradeVal)?.classes ?? [];
  const closeForm = () => { setShowForm(false); setEditMode(false); };

  const handleSave = () => {
    if (!name.trim() || !username.trim()) { Alert.alert("Missing", "Name and username required."); return; }
    if (editMode && selectedTeacher) {
      updateTeacher({ ...selectedTeacher, name: name.trim(), username: username.trim(), subject, class: classVal, avatar });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedTeacher(null); closeForm();
      Alert.alert("Updated!", `${name} updated.`);
    } else {
      const newT: Teacher = { id: genId(), name: name.trim(), username: username.trim(), password, role: "teacher", subject, class: classVal, avatar, approved: true };
      addTeacher(newT);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      closeForm();
      Alert.alert("Added!", `${newT.name} added.`);
    }
    setName(""); setUsername(""); setPassword("teacher123"); setSubject(SUBJECTS[0]); setGradeVal("4"); setClassVal("4S"); setAvatar("👩‍🏫");
  };

  const openEdit = (t: Teacher) => {
    setSelectedTeacher(t); setEditMode(true);
    setName(t.name); setUsername(t.username); setSubject(t.subject); setClassVal(t.class); setAvatar(t.avatar);
    const g = grades.find((gr) => gr.classes.includes(t.class));
    setGradeVal(g?.grade ?? "4");
    setShowForm(true);
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={teachers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.foreground }]}>Teachers 👩‍🏫</Text>
              <Pressable onPress={() => { setEditMode(false); setSelectedTeacher(null); setName(""); setUsername(""); setPassword("teacher123"); setSubject(SUBJECTS[0]); setGradeVal("4"); setClassVal("4S"); setAvatar("👩‍🏫"); setShowForm(true); }}
                style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            <Text style={[styles.countText, { color: colors.mutedForeground }]}>{teachers.length} teachers registered</Text>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.teacherCard, { backgroundColor: colors.card }]}>
            <Text style={styles.avatar}>{item.avatar}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.teacherName, { color: colors.foreground }]}>{item.name}</Text>
              <Text style={[styles.teacherMeta, { color: colors.mutedForeground }]}>@{item.username}</Text>
              <View style={styles.tagRow}>
                <View style={[styles.tag, { backgroundColor: "#22C55E22" }]}>
                  <Text style={[styles.tagText, { color: "#22C55E" }]}>{item.subject}</Text>
                </View>
                <View style={[styles.tag, { backgroundColor: "#6366F122" }]}>
                  <Text style={[styles.tagText, { color: "#6366F1" }]}>Class {item.class}</Text>
                </View>
              </View>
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
                <Pressable onPress={() => { removeTeacher(item.id); setSelectedTeacher(null); setDeletingId(null); }} style={[styles.iconBtn, { backgroundColor: "#EF4444" }]}>
                  <Ionicons name="checkmark" size={15} color="#fff" />
                </Pressable>
              </>
            ) : (
              <Pressable onPress={() => setDeletingId(item.id)} style={[styles.iconBtn, { backgroundColor: "#EF444418" }]}>
                <Ionicons name="trash-outline" size={15} color="#EF4444" />
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={<View style={styles.emptyState}><Ionicons name="school-outline" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No teachers yet</Text></View>}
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
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editMode ? "Edit Teacher" : "Add Teacher"}</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>FULL NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Teacher name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} returnKeyType="next" onSubmitEditing={() => usernameRef.current?.focus()} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput ref={usernameRef} style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" returnKeyType="next" />
              {!editMode && (
                <>
                  <Text style={[styles.label, { color: colors.mutedForeground }]}>PASSWORD</Text>
                  <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Set initial password" placeholderTextColor={colors.mutedForeground} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />
                </>
              )}

              <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                {allSubjects.map((s) => (
                  <Pressable key={s} onPress={() => setSubject(s)} style={[styles.chip, { backgroundColor: subject === s ? "#22C55E" : colors.muted }]}>
                    <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 8, marginBottom: 12, alignItems: "center" }}>
                <TextInput
                  style={[styles.input, { flex: 1, marginBottom: 0, backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Add new subject…"
                  placeholderTextColor={colors.mutedForeground}
                  value={newSubjectInput}
                  onChangeText={setNewSubjectInput}
                  autoCapitalize="words"
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    if (newSubjectInput.trim()) {
                      addCustomSubject(newSubjectInput.trim());
                      setSubject(newSubjectInput.trim());
                      setNewSubjectInput("");
                    }
                  }}
                />
                <Pressable
                  onPress={() => {
                    if (newSubjectInput.trim()) {
                      addCustomSubject(newSubjectInput.trim());
                      setSubject(newSubjectInput.trim());
                      setNewSubjectInput("");
                    }
                  }}
                  style={{ backgroundColor: "#22C55E", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12 }}>
                  <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13 }}>Add</Text>
                </Pressable>
              </View>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {TEACHER_AVATARS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOpt, { backgroundColor: avatar === a ? "#EF4444" + "33" : colors.muted, borderColor: avatar === a ? "#EF4444" : "transparent" }]}>
                    <Text style={{ fontSize: 22 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>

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

              <Pressable onPress={handleSave} style={[styles.submitBtn, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.submitBtnText}>{editMode ? "Save Changes" : "Add Teacher"}</Text>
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
  countText: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10 },
  teacherCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, gap: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  avatar: { fontSize: 32 },
  teacherName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  teacherMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  tagRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  tag: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  iconBtn: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  chip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  gradeChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  gradeChipTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  classRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarOpt: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 2 },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
});
