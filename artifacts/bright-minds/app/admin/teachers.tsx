import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Teacher, AVATAR_OPTIONS, SUBJECTS } from "@/data/seedData";

function genId() { return "t_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

export default function AdminTeachersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { teachers, addTeacher, removeTeacher, updateTeacher } = useData();

  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("teacher123");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [classVal, setClassVal] = useState("4S");
  const [avatar, setAvatar] = useState("👩‍🏫");

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const TEACHER_AVATARS = ["👩‍🏫", "👨‍🏫", "🧑‍🏫", "👩‍💻", "👨‍💻", "👩‍🔬", "👨‍🔬", "🧑‍🎓", ...AVATAR_OPTIONS.slice(0, 10)];

  const handleSave = () => {
    if (!name.trim() || !username.trim()) { Alert.alert("Missing", "Name and username required."); return; }
    if (editMode && selectedTeacher) {
      updateTeacher({ ...selectedTeacher, name: name.trim(), username: username.trim(), subject, class: classVal, avatar });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedTeacher(null); setEditMode(false);
    } else {
      const newT: Teacher = { id: genId(), name: name.trim(), username: username.trim(), password, role: "teacher", subject, class: classVal, avatar, approved: true };
      addTeacher(newT);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowForm(false);
      Alert.alert("Added!", `${newT.name} added.`);
    }
    setName(""); setUsername(""); setPassword("teacher123"); setSubject(SUBJECTS[0]); setClassVal("4S"); setAvatar("👩‍🏫");
  };

  const openEdit = (t: Teacher) => {
    setSelectedTeacher(t); setEditMode(true);
    setName(t.name); setUsername(t.username); setSubject(t.subject); setClassVal(t.class); setAvatar(t.avatar);
    setShowForm(true);
  };

  const handleDelete = (t: Teacher) => {
    Alert.alert("Remove", `Remove ${t.name}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => { removeTeacher(t.id); setSelectedTeacher(null); } },
    ]);
  };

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
              <Pressable onPress={() => { setEditMode(false); setSelectedTeacher(null); setName(""); setUsername(""); setPassword("teacher123"); setSubject(SUBJECTS[0]); setClassVal("4S"); setAvatar("👩‍🏫"); setShowForm(true); }} style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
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
                <View style={[styles.tag, { backgroundColor: "#22C55E" + "22" }]}>
                  <Text style={[styles.tagText, { color: "#22C55E" }]}>{item.subject}</Text>
                </View>
                <View style={[styles.tag, { backgroundColor: colors.primary + "22" }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>Class {item.class}</Text>
                </View>
              </View>
            </View>
            <Pressable onPress={() => openEdit(item)} style={[styles.iconBtn, { backgroundColor: colors.sky + "22" }]}>
              <Ionicons name="create-outline" size={15} color={colors.sky} />
            </Pressable>
            <Pressable onPress={() => handleDelete(item)} style={[styles.iconBtn, { backgroundColor: colors.destructive + "18" }]}>
              <Ionicons name="trash-outline" size={15} color={colors.destructive} />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<View style={styles.emptyState}><Ionicons name="school-outline" size={48} color={colors.mutedForeground} /><Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No teachers yet</Text></View>}
      />

      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => { setShowForm(false); setEditMode(false); }}>
        <View style={styles.modalOverlay}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editMode ? "Edit Teacher" : "Add Teacher"}</Text>
                <Pressable onPress={() => { setShowForm(false); setEditMode(false); }}><Ionicons name="close" size={22} color={colors.foreground} /></Pressable>
              </View>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {TEACHER_AVATARS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)} style={[styles.avatarOpt, { backgroundColor: avatar === a ? "#EF4444" + "33" : colors.muted, borderColor: avatar === a ? "#EF4444" : "transparent" }]}>
                    <Text style={{ fontSize: 22 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>FULL NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Teacher name" placeholderTextColor={colors.mutedForeground} value={name} onChangeText={setName} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="username" placeholderTextColor={colors.mutedForeground} value={username} onChangeText={setUsername} autoCapitalize="none" />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                {SUBJECTS.map((s) => (
                  <Pressable key={s} onPress={() => setSubject(s)} style={[styles.chip, { backgroundColor: subject === s ? "#22C55E" : colors.muted }]}>
                    <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>CLASS</Text>
              <View style={styles.classRow}>
                {["4S", "4A", "4B", "4C"].map((c) => (
                  <Pressable key={c} onPress={() => setClassVal(c)} style={[styles.classChip, { backgroundColor: classVal === c ? "#EF4444" : colors.muted }]}>
                    <Text style={[styles.classChipText, { color: classVal === c ? "#fff" : colors.mutedForeground }]}>{c}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={handleSave} style={[styles.submitBtn, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.submitBtnText}>{editMode ? "Save Changes" : "Add Teacher"}</Text>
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
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  chip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  classRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  classChip: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  classChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  avatarOpt: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 2 },
  submitBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  submitBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
