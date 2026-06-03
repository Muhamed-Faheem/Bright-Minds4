import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Homework, SUBJECTS, SUBJECT_COLORS } from "@/data/seedData";

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function SimpleDatePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const colors = useColors();
  const today = new Date();
  return (
    <View style={dpStyles.row}>
      {[
        { label: "Day", min: 1, max: 31, get: () => value.getDate(), set: (v: number) => { const d = new Date(value); d.setDate(v); onChange(d); } },
        { label: "Month", min: 0, max: 11, get: () => value.getMonth(), set: (v: number) => { const d = new Date(value); d.setMonth(v); onChange(d); }, display: (v: number) => MONTHS[v] },
        { label: "Year", min: today.getFullYear(), max: today.getFullYear() + 2, get: () => value.getFullYear(), set: (v: number) => { const d = new Date(value); d.setFullYear(v); onChange(d); } },
      ].map((col) => {
        const cur = col.get();
        const display = (col as any).display ? (col as any).display(cur) : String(cur);
        return (
          <View key={col.label} style={dpStyles.col}>
            <Text style={[dpStyles.colLabel, { color: colors.mutedForeground }]}>{col.label}</Text>
            <View style={[dpStyles.picker, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Pressable onPress={() => col.set(Math.max(col.min, cur - 1))} style={dpStyles.arrow}><Ionicons name="chevron-up" size={16} color={colors.primary} /></Pressable>
              <Text style={[dpStyles.value, { color: colors.foreground }]}>{display}</Text>
              <Pressable onPress={() => col.set(Math.min(col.max, cur + 1))} style={dpStyles.arrow}><Ionicons name="chevron-down" size={16} color={colors.primary} /></Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}
const dpStyles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10, marginBottom: 8 },
  col: { flex: 1, alignItems: "center" },
  colLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", marginBottom: 4, letterSpacing: 0.5 },
  picker: { borderRadius: 12, borderWidth: 1, alignItems: "center", paddingVertical: 4, width: "100%" },
  arrow: { padding: 6 },
  value: { fontSize: 15, fontFamily: "Inter_700Bold", paddingVertical: 4 },
});

export default function TeacherHomeworkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { homework, addHomework, updateHomework, removeHomework } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [showForm, setShowForm] = useState(false);
  const [editingHw, setEditingHw] = useState<Homework | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
  const [selectedHw, setSelectedHw] = useState<Homework | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const openCreate = () => {
    setEditingHw(null);
    setTitle(""); setInstructions(""); setSubject(SUBJECTS[0]);
    setDueDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
    setShowForm(true);
  };

  const openEdit = (hw: Homework) => {
    setEditingHw(hw);
    setTitle(hw.title); setInstructions(hw.instructions); setSubject(hw.subject);
    setDueDate(new Date(hw.dueDate));
    setSelectedHw(null);
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingHw(null); };

  const handleSave = () => {
    Keyboard.dismiss();
    if (!title.trim() || !instructions.trim()) { Alert.alert("Missing Info", "Please fill title and instructions."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (editingHw) {
      updateHomework({ ...editingHw, title: title.trim(), subject, instructions: instructions.trim(), dueDate: dueDate.toISOString() });
    } else {
      const newHw: Homework = {
        id: genId(), title: title.trim(), subject, instructions: instructions.trim(),
        dueDate: dueDate.toISOString(), class: teacher?.class ?? "4S",
        createdBy: teacher?.id ?? "t1", createdAt: new Date().toISOString(), submissions: [],
      };
      addHomework(newHw);
    }
    setTitle(""); setInstructions(""); setSubject(SUBJECTS[0]); setDueDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
    setShowForm(false); setEditingHw(null);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={homework}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <View>
            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.foreground }]}>Homework 📚</Text>
              <Pressable onPress={openCreate} style={[styles.addBtn, { backgroundColor: colors.green }]}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>New</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const subColor = SUBJECT_COLORS[item.subject] ?? colors.primary;
          const sub = item.submissions.length;
          return (
            <Pressable onPress={() => setSelectedHw(item)}
              style={({ pressed }) => [styles.hwCard, { backgroundColor: colors.card, borderLeftColor: subColor }, pressed && { opacity: 0.8 }]}>
              <View style={styles.hwTop}>
                <View style={[styles.subTag, { backgroundColor: subColor + "22" }]}>
                  <Text style={[styles.subTagText, { color: subColor }]}>{item.subject}</Text>
                </View>
                <View style={[styles.subBadge, { backgroundColor: sub > 0 ? colors.success + "22" : colors.muted }]}>
                  <Text style={[styles.subBadgeText, { color: sub > 0 ? colors.success : colors.mutedForeground }]}>
                    {sub} submission{sub !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>
              <Text style={[styles.hwTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.hwInstr, { color: colors.mutedForeground }]} numberOfLines={2}>{item.instructions}</Text>
              <View style={styles.hwFooter}>
                <Ionicons name="calendar-outline" size={12} color={colors.mutedForeground} />
                <Text style={[styles.hwDue, { color: colors.mutedForeground }]}>Due: {new Date(item.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</Text>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No homework yet. Create one!</Text>
          </View>
        }
      />

      {/* Create Form Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={closeForm}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end" }}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeForm} />
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editingHw ? "Edit Homework" : "Create Homework"}</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 500 }}>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>TITLE</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Homework title" placeholderTextColor={colors.mutedForeground} value={title} onChangeText={setTitle} returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 4 }}>
                {SUBJECTS.map((s) => (
                  <Pressable key={s} onPress={() => setSubject(s)} style={[styles.chip, { backgroundColor: subject === s ? SUBJECT_COLORS[s] ?? colors.primary : colors.muted }]}>
                    <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={[styles.label, { color: colors.mutedForeground }]}>INSTRUCTIONS</Text>
              <TextInput style={[styles.input, styles.multiline, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Describe the task..." placeholderTextColor={colors.mutedForeground} value={instructions} onChangeText={setInstructions} multiline numberOfLines={4} />
              <Text style={[styles.label, { color: colors.mutedForeground }]}>DUE DATE</Text>
              <SimpleDatePicker value={dueDate} onChange={setDueDate} />
              <View style={[styles.datePreview, { backgroundColor: colors.primary + "18" }]}>
                <Ionicons name="calendar" size={14} color={colors.primary} />
                <Text style={[styles.datePreviewText, { color: colors.primary }]}>
                  Due: {dueDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                </Text>
              </View>
              <View style={styles.quickDates}>
                {[{ label: "+1 day", days: 1 }, { label: "+3 days", days: 3 }, { label: "+1 week", days: 7 }, { label: "+2 weeks", days: 14 }].map(({ label, days }) => (
                  <Pressable key={label} onPress={() => setDueDate(new Date(Date.now() + days * 24 * 60 * 60 * 1000))} style={[styles.quickBtn, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.quickBtnText, { color: colors.primary }]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={handleSave} style={[styles.createBtn, { backgroundColor: editingHw ? colors.primary : colors.green }]}>
                <Text style={styles.createBtnText}>{editingHw ? "Save Changes" : "Assign to Class 4S"}</Text>
              </Pressable>
              <Pressable onPress={closeForm} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Submissions Modal */}
      <Modal visible={!!selectedHw} animationType="slide" transparent onRequestClose={() => setSelectedHw(null)}>
        <Pressable style={styles.overlay} onPress={() => setSelectedHw(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Submissions</Text>
            <Text style={[styles.hwTitleInModal, { color: colors.mutedForeground }]}>{selectedHw?.title}</Text>
            <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
              {(selectedHw?.submissions.length ?? 0) === 0 ? (
                <Text style={[styles.noSub, { color: colors.mutedForeground }]}>No submissions yet.</Text>
              ) : (
                selectedHw?.submissions.map((sub) => (
                  <View key={sub.studentId} style={[styles.subRow, { backgroundColor: colors.muted }]}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.subName, { color: colors.foreground }]}>{sub.studentName}</Text>
                      {sub.note ? <Text style={[styles.subNote, { color: colors.mutedForeground }]}>{sub.note}</Text> : null}
                      <Text style={[styles.subTime, { color: colors.mutedForeground }]}>{new Date(sub.submittedAt).toLocaleDateString()}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <Pressable onPress={() => openEdit(selectedHw!)} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.primary + "18" }]}>
                <Ionicons name="create-outline" size={16} color={colors.primary} />
                <Text style={[styles.deleteBtnText, { color: colors.primary }]}>Edit</Text>
              </Pressable>
              {confirmDeleteId === selectedHw?.id ? (
                <>
                  <Pressable onPress={() => setConfirmDeleteId(null)} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.muted }]}>
                    <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 13 }}>Cancel</Text>
                  </Pressable>
                  <Pressable onPress={() => { removeHomework(selectedHw!.id); setSelectedHw(null); setConfirmDeleteId(null); }} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.destructive }]}>
                    <Ionicons name="trash-outline" size={16} color="#fff" />
                    <Text style={[styles.deleteBtnText, { color: "#fff" }]}>Confirm</Text>
                  </Pressable>
                </>
              ) : (
                <Pressable onPress={() => setConfirmDeleteId(selectedHw?.id ?? null)} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.destructive + "18" }]}>
                  <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                  <Text style={[styles.deleteBtnText, { color: colors.destructive }]}>Delete</Text>
                </Pressable>
              )}
            </View>
            <Pressable onPress={() => setSelectedHw(null)} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  hwCard: { borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  hwTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  subTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  subBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  hwTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  hwInstr: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 6 },
  hwFooter: { flexDirection: "row", alignItems: "center", gap: 4 },
  hwDue: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  datePreview: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, padding: 10, marginBottom: 10 },
  datePreviewText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  quickDates: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 4 },
  quickBtn: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  quickBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  createBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  createBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  hwTitleInModal: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 12 },
  noSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
  subRow: { flexDirection: "row", alignItems: "flex-start", borderRadius: 12, padding: 12, marginBottom: 8 },
  subName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  subTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  deleteBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, paddingVertical: 12 },
  deleteBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
