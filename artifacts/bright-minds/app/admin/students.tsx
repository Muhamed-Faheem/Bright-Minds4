import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert, FlatList, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Student, AVATAR_OPTIONS, SUBJECTS } from "@/data/seedData";
import * as Haptics from "expo-haptics";

function genId() { return "s_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

export default function AdminStudentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { students, homework, addStudent, removeStudent, updateStudent } = useData();

  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("password123");
  const [isIslamic, setIsIslamic] = useState(false);
  const [avatar, setAvatar] = useState("🧑");
  const [classVal, setClassVal] = useState("4S");

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) || s.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (!name.trim() || !username.trim()) { Alert.alert("Missing", "Name and username required."); return; }
    if (editMode && selectedStudent) {
      updateStudent({ ...selectedStudent, name: name.trim(), username: username.trim(), isIslamic, avatar, class: classVal });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedStudent(null); setEditMode(false);
    } else {
      const newS: Student = {
        id: genId(), name: name.trim(), username: username.trim(), password, role: "student",
        grade: "4", class: classVal, isIslamic, points: 0, avatar, badges: [], rank: students.length + 1, approved: true,
      };
      addStudent(newS);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowForm(false);
      Alert.alert("Added!", `${newS.name} added.`);
    }
    setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setClassVal("4S");
  };

  const openEdit = (s: Student) => {
    setSelectedStudent(s); setEditMode(true);
    setName(s.name); setUsername(s.username); setIsIslamic(s.isIslamic); setAvatar(s.avatar); setClassVal(s.class);
    setShowForm(true);
  };

  const handleDelete = (s: Student) => {
    Alert.alert("Remove", `Remove ${s.name}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { removeStudent(s.id); setSelectedStudent(null); } },
    ]);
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
              <Pressable onPress={() => { setEditMode(false); setSelectedStudent(null); setName(""); setUsername(""); setPassword("password123"); setIsIslamic(false); setAvatar("🧑"); setClassVal("4S"); setShowForm(true); }} style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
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
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>@{item.username} · {item.class} · ⭐{item.points}</Text>
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>{hwDone}/{homework.length} hw · {item.isIslamic ? "Islamic" : "General"}</Text>
              </View>
              <Pressable onPress={() => openEdit(item)} style={[styles.iconBtn, { backgroundColor: colors.sky + "22" }]}>
                <Ionicons name="create-outline" size={15} color={colors.sky} />
              </Pressable>
              <Pressable onPress={() => handleDelete(item)} style={[styles.iconBtn, { backgroundColor: colors.destructive + "18" }]}>
                <Ionicons name="trash-outline" size={15} color={colors.destructive} />
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={<View style={styles.emptyState}><Ionicons name="people-outline" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No students found</Text></View>}
      />

      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => { setShowForm(false); setEditMode(false); }}>
        <View style={styles.modalOverlay}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editMode ? "Edit Student" : "Add Student"}</Text>
                <Pressable onPress={() => { setShowForm(false); setEditMode(false); }}><Ionicons name="close" size={22} color={colors.foreground} /></Pressable>
              </View>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {AVATAR_OPTIONS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOpt, { backgroundColor: avatar === a ? colors.primary + "33" : colors.muted, borderColor: avatar === a ? colors.primary : "transparent" }]}>
                    <Text style={{ fontSize: 22 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>FULL NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Student name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>CLASS</Text>
              <View style={styles.classRow}>
                {["4S", "4A", "4B", "4C"].map((c) => (
                  <Pressable key={c} onPress={() => setClassVal(c)} style={[styles.classChip, { backgroundColor: classVal === c ? "#EF4444" : colors.muted }]}>
                    <Text style={[styles.classChipText, { color: classVal === c ? "#fff" : colors.mutedForeground }]}>{c}</Text>
                  </Pressable>
                ))}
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
            </View>
          </ScrollView>
        </View>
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
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  classRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarOpt: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 2 },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: 12, borderWidth: 1, padding: 14, marginTop: 8 },
  toggleLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  toggleSwitch: { width: 44, height: 24, borderRadius: 12, padding: 2, justifyContent: "center" },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: "#fff" },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
