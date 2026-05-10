import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert, FlatList, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Student, AVATAR_OPTIONS } from "@/data/seedData";

function genId() { return "s_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

export default function TeacherStudentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { students, homework, addStudent, removeStudent, updateStudent, grades } = useData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "islamic" | "general">("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("password123");
  const [isIslamic, setIsIslamic] = useState(false);
  const [avatar, setAvatar] = useState("🧑");
  const [gradeVal, setGradeVal] = useState("4");
  const [classVal, setClassVal] = useState("4S");
  const usernameRef = useRef<TextInput>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const filtered = students.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.username.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === "islamic") return s.isIslamic;
    if (filter === "general") return !s.isIslamic;
    return true;
  });

  const currentGrade = grades.find((g) => g.grade === gradeVal);
  const classesForGrade = currentGrade?.classes ?? [];

  const closeDetail = () => setSelectedStudent(null);
  const closeForm = () => { setShowAddForm(false); setEditMode(false); };

  const handleAdd = () => {
    if (!name.trim() || !username.trim()) { Alert.alert("Missing Info", "Name and username are required."); return; }
    const newS: Student = {
      id: genId(), name: name.trim(), username: username.trim(), password, role: "student",
      grade: gradeVal, class: classVal, isIslamic, points: 0, avatar, badges: [], rank: students.length + 1, approved: true,
    };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addStudent(newS);
    closeForm();
    setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setGradeVal("4"); setClassVal("4S");
    Alert.alert("Added!", `${newS.name} has been added to Class ${classVal}.`);
  };

  const handleEdit = () => {
    if (!selectedStudent || !name.trim()) return;
    updateStudent({ ...selectedStudent, name: name.trim(), username: username.trim(), isIslamic, avatar, grade: gradeVal, class: classVal });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    closeForm(); setSelectedStudent(null);
    Alert.alert("Updated!", "Student profile updated.");
  };

  const handleDelete = (student: Student) => {
    Alert.alert("Remove Student", `Remove ${student.name} from class?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { removeStudent(student.id); setSelectedStudent(null); } },
    ]);
  };

  const openEdit = (student: Student) => {
    setSelectedStudent(null);
    setTimeout(() => {
      setEditMode(true); setShowAddForm(true);
      setName(student.name); setUsername(student.username); setIsIslamic(student.isIslamic); setAvatar(student.avatar);
      setGradeVal(student.grade ?? "4"); setClassVal(student.class ?? "4S");
    }, 100);
  };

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
              <Pressable onPress={() => { setEditMode(false); setSelectedStudent(null); setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setGradeVal("4"); setClassVal("4S"); setShowAddForm(true); }}
                style={[styles.addBtn, { backgroundColor: colors.green }]}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={16} color={colors.mutedForeground} />
              <TextInput style={[styles.searchInput, { color: colors.foreground }]} placeholder="Search students..."
                placeholderTextColor={colors.mutedForeground} value={search} onChangeText={setSearch} />
            </View>
            <View style={styles.filterRow}>
              {(["all", "islamic", "general"] as const).map((f) => (
                <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterBtn, { backgroundColor: filter === f ? colors.green : colors.muted }]}>
                  <Text style={[styles.filterText, { color: filter === f ? "#fff" : colors.mutedForeground }]}>
                    {f === "all" ? "All" : f === "islamic" ? "Islamic" : "General"}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.countText, { color: colors.mutedForeground }]}>{filtered.length} of {students.length} students</Text>
          </>
        }
        renderItem={({ item, index }) => {
          const hwSubmitted = homework.filter((hw) => hw.submissions.some((s) => s.studentId === item.id)).length;
          return (
            <Pressable onPress={() => setSelectedStudent(item)}
              style={({ pressed }) => [styles.studentCard, { backgroundColor: colors.card }, pressed && { opacity: 0.8 }]}>
              <View style={[styles.rankBubble, { backgroundColor: colors.primary + "22" }]}>
                <Text style={[styles.rankText, { color: colors.primary }]}>#{index + 1}</Text>
              </View>
              <Text style={styles.avatarText}>{item.avatar}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.studentName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>@{item.username} · ⭐{item.points}pts · {hwSubmitted}/{homework.length} hw</Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: 4 }}>
                {item.isIslamic && <View style={[styles.isTag, { backgroundColor: "#10B981" + "22" }]}><Text style={{ color: "#10B981", fontSize: 10, fontFamily: "Inter_600SemiBold" }}>Islamic</Text></View>}
                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No students found</Text>
          </View>
        }
      />

      {/* Student Detail Modal */}
      <Modal visible={!!selectedStudent && !editMode} animationType="slide" transparent onRequestClose={closeDetail}>
        <Pressable style={styles.overlay} onPress={closeDetail}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            {selectedStudent && (
              <>
                <View style={styles.profileRow}>
                  <Text style={{ fontSize: 54 }}>{selectedStudent.avatar}</Text>
                  <View style={{ flex: 1, marginLeft: 16 }}>
                    <Text style={[styles.modalTitle, { color: colors.foreground }]}>{selectedStudent.name}</Text>
                    <Text style={[styles.metaText, { color: colors.mutedForeground }]}>@{selectedStudent.username}</Text>
                    <Text style={[styles.metaText, { color: colors.mutedForeground }]}>Grade {selectedStudent.grade} · Class {selectedStudent.class} · {selectedStudent.isIslamic ? "Islamic" : "General"}</Text>
                  </View>
                </View>
                <View style={styles.statsRow}>
                  <View style={[styles.miniStat, { backgroundColor: colors.primary + "18" }]}>
                    <Text style={[styles.miniValue, { color: colors.primary }]}>⭐ {selectedStudent.points}</Text>
                    <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>Points</Text>
                  </View>
                  <View style={[styles.miniStat, { backgroundColor: colors.accent + "18" }]}>
                    <Text style={[styles.miniValue, { color: colors.accent }]}>#{selectedStudent.rank}</Text>
                    <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>Rank</Text>
                  </View>
                  <View style={[styles.miniStat, { backgroundColor: colors.success + "18" }]}>
                    <Text style={[styles.miniValue, { color: colors.success }]}>{homework.filter((hw) => hw.submissions.some((s) => s.studentId === selectedStudent.id)).length}</Text>
                    <Text style={[styles.miniLabel, { color: colors.mutedForeground }]}>HW Done</Text>
                  </View>
                </View>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>BADGES</Text>
                <View style={styles.badgeGrid}>
                  {selectedStudent.badges.length === 0
                    ? <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No badges yet</Text>
                    : selectedStudent.badges.map((b) => (
                      <View key={b} style={[styles.badgeChip, { backgroundColor: colors.accent + "22" }]}>
                        <Text style={[styles.badgeText, { color: colors.accent }]}>🏅 {b}</Text>
                      </View>
                    ))}
                </View>
                <View style={styles.actionBtns}>
                  <Pressable onPress={() => openEdit(selectedStudent)} style={[styles.editBtn, { backgroundColor: colors.sky }]}>
                    <Ionicons name="create-outline" size={16} color="#fff" />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => handleDelete(selectedStudent)} style={[styles.deleteBtn, { backgroundColor: colors.destructive }]}>
                    <Ionicons name="trash-outline" size={16} color="#fff" />
                    <Text style={styles.editBtnText}>Remove</Text>
                  </Pressable>
                </View>
                <Pressable onPress={closeDetail} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add / Edit Modal */}
      <Modal visible={showAddForm || editMode} animationType="slide" transparent onRequestClose={closeForm}>
        <Pressable style={styles.overlay} onPress={closeForm}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editMode ? "Edit Student" : "Add Student"}</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOption, { backgroundColor: avatar === a ? colors.primary + "33" : colors.muted, borderColor: avatar === a ? colors.primary : "transparent" }]}>
                    <Text style={{ fontSize: 22 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FULL NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Student name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} returnKeyType="next" onSubmitEditing={() => usernameRef.current?.focus()} />

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput ref={usernameRef} style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />

              {!editMode && (
                <>
                  <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PASSWORD</Text>
                  <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="password" placeholderTextColor={colors.mutedForeground} value={password} onChangeText={setPassword} />
                </>
              )}

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>GRADE</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                {grades.map((g) => (
                  <Pressable key={g.grade} onPress={() => { setGradeVal(g.grade); setClassVal(g.classes[0] ?? ""); }}
                    style={[styles.gradeChip, { backgroundColor: gradeVal === g.grade ? colors.green : colors.muted }]}>
                    <Text style={[styles.gradeChipTxt, { color: gradeVal === g.grade ? "#fff" : colors.mutedForeground }]}>Grade {g.grade}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CLASS</Text>
              <View style={styles.classRow}>
                {classesForGrade.map((c) => (
                  <Pressable key={c} onPress={() => setClassVal(c)} style={[styles.classChip, { backgroundColor: classVal === c ? colors.green : colors.muted }]}>
                    <Text style={[styles.classChipText, { color: classVal === c ? "#fff" : colors.mutedForeground }]}>{c}</Text>
                  </Pressable>
                ))}
                {classesForGrade.length === 0 && (
                  <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular" }}>No classes for this grade</Text>
                )}
              </View>

              <Pressable onPress={() => setIsIslamic((p) => !p)} style={[styles.toggleRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>Islamic Studies student?</Text>
                <View style={[styles.toggleSwitch, { backgroundColor: isIslamic ? "#10B981" : colors.border }]}>
                  <View style={[styles.toggleThumb, { transform: [{ translateX: isIslamic ? 20 : 2 }] }]} />
                </View>
              </Pressable>

              <Pressable onPress={editMode ? handleEdit : handleAdd} style={[styles.submitBtn, { backgroundColor: colors.green }]}>
                <Text style={styles.submitBtnText}>{editMode ? "Save Changes" : `Add to Class ${classVal}`}</Text>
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
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 44, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  filterBtn: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  filterText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  countText: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 12 },
  studentCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 12, marginBottom: 10, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  rankBubble: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", marginRight: 8 },
  rankText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  avatarText: { fontSize: 28, marginRight: 10 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  isTag: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  profileRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  metaText: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  miniStat: { flex: 1, borderRadius: 12, padding: 10, alignItems: "center" },
  miniValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  miniLabel: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5, marginBottom: 8, marginTop: 4 },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  badgeChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  actionBtns: { flexDirection: "row", gap: 10 },
  editBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, paddingVertical: 12 },
  deleteBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, paddingVertical: 12 },
  editBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  avatarOption: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 2 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  gradeChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  gradeChipTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  classRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, padding: 14, marginTop: 8, marginBottom: 4 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
});
