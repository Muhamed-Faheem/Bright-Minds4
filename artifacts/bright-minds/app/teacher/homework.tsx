import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Homework, SUBJECTS, SUBJECT_COLORS } from "@/data/seedData";

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const GRADES = ["KG1","KG2","Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","Grade 7","Grade 8","All Grades"];
const DIVISIONS = ["A","B","C","D","S","All Divisions"];

function getClassLabel(grade: string, division: string) {
  if (grade === "All Grades") return "All Classes";
  if (division === "All Divisions") return grade + " – All";
  return grade.replace("Grade ","") + division;
}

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
              <Pressable onPress={() => col.set(Math.max(col.min, cur - 1))} style={dpStyles.arrow}>
                <Ionicons name="chevron-up" size={16} color={colors.primary} />
              </Pressable>
              <Text style={[dpStyles.value, { color: colors.foreground }]}>{display}</Text>
              <Pressable onPress={() => col.set(Math.min(col.max, cur + 1))} style={dpStyles.arrow}>
                <Ionicons name="chevron-down" size={16} color={colors.primary} />
              </Pressable>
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

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingHw, setEditingHw] = useState<Homework | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
  const [grade, setGrade] = useState("Grade 4");
  const [division, setDivision] = useState("S");

  // Submissions viewer state
  const [selectedHw, setSelectedHw] = useState<Homework | null>(null);
  // Inline delete confirm per card
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle(""); setInstructions(""); setSubject(SUBJECTS[0]);
    setDueDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000));
    setGrade("Grade 4"); setDivision("S");
  };

  const openCreate = () => {
    setEditingHw(null);
    resetForm();
    setShowForm(true);
  };

  const openEdit = (hw: Homework) => {
    setEditingHw(hw);
    setTitle(hw.title);
    setInstructions(hw.instructions);
    setSubject(hw.subject);
    setDueDate(new Date(hw.dueDate));
    // Parse class back to grade/division for display
    setGrade("Grade 4"); setDivision("S");
    setSelectedHw(null);
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingHw(null); };

  const handleSave = () => {
    Keyboard.dismiss();
    if (!title.trim() || !instructions.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const classLabel = getClassLabel(grade, division);
    if (editingHw) {
      updateHomework({ ...editingHw, title: title.trim(), subject, instructions: instructions.trim(), dueDate: dueDate.toISOString(), class: classLabel });
    } else {
      addHomework({
        id: genId(), title: title.trim(), subject, instructions: instructions.trim(),
        dueDate: dueDate.toISOString(), class: classLabel,
        createdBy: teacher?.id ?? "t1", createdAt: new Date().toISOString(), submissions: [],
      });
    }
    resetForm();
    setShowForm(false);
    setEditingHw(null);
  };

  const handleDelete = (id: string) => {
    removeHomework(id);
    setSelectedHw(null);
    setConfirmDeleteId(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={homework}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.title, { color: colors.foreground }]}>Homework 📚</Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{homework.length} assignment{homework.length !== 1 ? "s" : ""}</Text>
            </View>
            <Pressable onPress={openCreate} style={[styles.addBtn, { backgroundColor: colors.green }]}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addBtnText}>New</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const subColor = SUBJECT_COLORS[item.subject] ?? colors.primary;
          const subCount = item.submissions.length;
          const isConfirmingDelete = confirmDeleteId === item.id;
          return (
            <View style={[styles.hwCard, { backgroundColor: colors.card, borderLeftColor: subColor }]}>
              {/* Top row: subject + class badge */}
              <View style={styles.hwTop}>
                <View style={[styles.subTag, { backgroundColor: subColor + "20" }]}>
                  <Text style={[styles.subTagText, { color: subColor }]}>{item.subject}</Text>
                </View>
                <View style={[styles.classBadge, { backgroundColor: colors.primary + "18" }]}>
                  <Ionicons name="people-outline" size={11} color={colors.primary} />
                  <Text style={[styles.classBadgeText, { color: colors.primary }]}>{item.class}</Text>
                </View>
              </View>

              {/* Title + instructions */}
              <Text style={[styles.hwTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.hwInstr, { color: colors.mutedForeground }]} numberOfLines={2}>{item.instructions}</Text>

              {/* Footer: due date + submission count */}
              <View style={styles.hwMeta}>
                <View style={styles.hwMetaItem}>
                  <Ionicons name="calendar-outline" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.hwMetaText, { color: colors.mutedForeground }]}>
                    Due: {new Date(item.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedHw(item)} style={[styles.subCountBtn, { backgroundColor: subCount > 0 ? colors.green + "20" : colors.muted }]}>
                  <Ionicons name="checkmark-circle-outline" size={12} color={subCount > 0 ? colors.green : colors.mutedForeground} />
                  <Text style={[styles.hwMetaText, { color: subCount > 0 ? colors.green : colors.mutedForeground }]}>
                    {subCount} submitted
                  </Text>
                </Pressable>
              </View>

              {/* Edit / Delete row — always visible on card */}
              <View style={[styles.cardActions, { borderTopColor: colors.border }]}>
                <Pressable onPress={() => openEdit(item)} style={[styles.cardActionBtn, { backgroundColor: colors.primary + "15" }]}>
                  <Ionicons name="create-outline" size={15} color={colors.primary} />
                  <Text style={[styles.cardActionText, { color: colors.primary }]}>Edit</Text>
                </Pressable>

                {isConfirmingDelete ? (
                  <>
                    <Pressable onPress={() => setConfirmDeleteId(null)} style={[styles.cardActionBtn, { flex: 1, backgroundColor: colors.muted }]}>
                      <Ionicons name="close" size={15} color={colors.mutedForeground} />
                      <Text style={[styles.cardActionText, { color: colors.mutedForeground }]}>Cancel</Text>
                    </Pressable>
                    <Pressable onPress={() => handleDelete(item.id)} style={[styles.cardActionBtn, { flex: 1, backgroundColor: colors.destructive }]}>
                      <Ionicons name="checkmark" size={15} color="#fff" />
                      <Text style={[styles.cardActionText, { color: "#fff" }]}>Confirm Delete</Text>
                    </Pressable>
                  </>
                ) : (
                  <Pressable onPress={() => setConfirmDeleteId(item.id)} style={[styles.cardActionBtn, { backgroundColor: colors.destructive + "15" }]}>
                    <Ionicons name="trash-outline" size={15} color={colors.destructive} />
                    <Text style={[styles.cardActionText, { color: colors.destructive }]}>Delete</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No homework yet. Tap New to create one!</Text>
          </View>
        }
      />

      {/* ── Create / Edit Form Modal ── */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={closeForm}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
          <Pressable style={styles.overlay} onPress={closeForm}>
            <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                {editingHw ? "Edit Homework" : "New Homework"}
              </Text>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
                style={{ maxHeight: Platform.OS === "web" ? 540 : 500 }}>

                {/* Title */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>TITLE</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Homework title" placeholderTextColor={colors.mutedForeground}
                  value={title} onChangeText={setTitle} returnKeyType="done" onSubmitEditing={Keyboard.dismiss}
                />

                {/* Subject */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                  {SUBJECTS.map((s) => (
                    <Pressable key={s} onPress={() => setSubject(s)}
                      style={[styles.chip, { backgroundColor: subject === s ? (SUBJECT_COLORS[s] ?? colors.primary) : colors.muted }]}>
                      <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border, marginBottom: 4 }]}
                  placeholder="Or type a custom subject name..."
                  placeholderTextColor={colors.mutedForeground}
                  value={SUBJECTS.includes(subject) ? "" : subject}
                  onChangeText={(v) => setSubject(v || SUBJECTS[0])}
                />

                {/* Assign To */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>ASSIGN TO</Text>
                <View style={[styles.assignBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  {/* Grade row */}
                  <Text style={[styles.assignSubLabel, { color: colors.mutedForeground }]}>Grade</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                    {GRADES.map((g) => (
                      <Pressable key={g} onPress={() => setGrade(g)}
                        style={[styles.assignChip, { backgroundColor: grade === g ? colors.accent : colors.card, borderColor: grade === g ? colors.accent : colors.border }]}>
                        <Text style={[styles.assignChipText, { color: grade === g ? "#fff" : colors.foreground }]}>{g}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>

                  {/* Division row */}
                  <Text style={[styles.assignSubLabel, { color: colors.mutedForeground }]}>Division</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {DIVISIONS.map((d) => (
                      <Pressable key={d} onPress={() => setDivision(d)}
                        style={[styles.assignChip, { backgroundColor: division === d ? colors.primary : colors.card, borderColor: division === d ? colors.primary : colors.border }]}>
                        <Text style={[styles.assignChipText, { color: division === d ? "#fff" : colors.foreground }]}>{d}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>

                  {/* Preview */}
                  <View style={[styles.assignPreview, { backgroundColor: colors.primary + "18", marginTop: 10 }]}>
                    <Ionicons name="people" size={13} color={colors.primary} />
                    <Text style={[styles.assignPreviewText, { color: colors.primary }]}>
                      Assigning to: <Text style={{ fontFamily: "Inter_700Bold" }}>{getClassLabel(grade, division)}</Text>
                    </Text>
                  </View>
                </View>

                {/* Instructions */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>INSTRUCTIONS</Text>
                <TextInput
                  style={[styles.input, styles.multiline, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="Describe the task..." placeholderTextColor={colors.mutedForeground}
                  value={instructions} onChangeText={setInstructions} multiline numberOfLines={4}
                />

                {/* Due date */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>DUE DATE</Text>
                <SimpleDatePicker value={dueDate} onChange={setDueDate} />
                <View style={[styles.datePreview, { backgroundColor: colors.primary + "15" }]}>
                  <Ionicons name="calendar" size={14} color={colors.primary} />
                  <Text style={[styles.datePreviewText, { color: colors.primary }]}>
                    {dueDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                  </Text>
                </View>
                <View style={styles.quickDates}>
                  {[{ label: "+1 day", days: 1 }, { label: "+3 days", days: 3 }, { label: "+1 week", days: 7 }, { label: "+2 weeks", days: 14 }].map(({ label, days }) => (
                    <Pressable key={label} onPress={() => setDueDate(new Date(Date.now() + days * 86400000))}
                      style={[styles.quickBtn, { backgroundColor: colors.muted }]}>
                      <Text style={[styles.quickBtnText, { color: colors.primary }]}>{label}</Text>
                    </Pressable>
                  ))}
                </View>

                <Pressable onPress={handleSave}
                  style={[styles.saveBtn, { backgroundColor: editingHw ? colors.primary : colors.green }]}>
                  <Text style={styles.saveBtnText}>
                    {editingHw ? "Save Changes" : `Assign to ${getClassLabel(grade, division)}`}
                  </Text>
                </Pressable>
                <Pressable onPress={closeForm} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                </Pressable>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Submissions Viewer Modal ── */}
      <Modal visible={!!selectedHw} animationType="slide" transparent onRequestClose={() => setSelectedHw(null)}>
        <Pressable style={styles.overlay} onPress={() => setSelectedHw(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Submissions</Text>
            <Text style={[styles.subModalMeta, { color: colors.mutedForeground }]}>
              {selectedHw?.title} · {selectedHw?.class}
            </Text>
            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              {(selectedHw?.submissions.length ?? 0) === 0 ? (
                <Text style={[styles.noSub, { color: colors.mutedForeground }]}>No submissions yet.</Text>
              ) : (
                selectedHw?.submissions.map((sub) => (
                  <View key={sub.studentId} style={[styles.subRow, { backgroundColor: colors.muted }]}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.green} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.subName, { color: colors.foreground }]}>{sub.studentName}</Text>
                      {sub.note ? <Text style={[styles.subNote, { color: colors.mutedForeground }]}>{sub.note}</Text> : null}
                      <Text style={[styles.subTime, { color: colors.mutedForeground }]}>{new Date(sub.submittedAt).toLocaleDateString()}</Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
            <Pressable onPress={() => setSelectedHw(null)} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 12 }]}>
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
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  hwCard: { borderRadius: 14, marginBottom: 12, borderLeftWidth: 4, overflow: "hidden", backgroundColor: "#fff" },
  hwTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, paddingBottom: 8 },
  subTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  classBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  classBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  hwTitle: { fontSize: 15, fontFamily: "Inter_700Bold", paddingHorizontal: 14, marginBottom: 4 },
  hwInstr: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, paddingHorizontal: 14, marginBottom: 10 },
  hwMeta: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, marginBottom: 10 },
  hwMetaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  hwMetaText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  subCountBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  cardActions: { flexDirection: "row", gap: 8, padding: 10, borderTopWidth: 1 },
  cardActionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, borderRadius: 10, paddingVertical: 9 },
  cardActionText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium", textAlign: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 4 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 14, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  assignBox: { borderRadius: 14, borderWidth: 1, padding: 12 },
  assignSubLabel: { fontSize: 10, fontFamily: "Inter_700Bold", marginBottom: 6, letterSpacing: 0.4 },
  assignChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, marginRight: 8, borderWidth: 1.5 },
  assignChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  assignPreview: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, padding: 10 },
  assignPreviewText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  datePreview: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, padding: 10, marginBottom: 10 },
  datePreviewText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  quickDates: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 4 },
  quickBtn: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  quickBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  subModalMeta: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  noSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
  subRow: { flexDirection: "row", alignItems: "flex-start", borderRadius: 12, padding: 12, marginBottom: 8 },
  subName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  subTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
});
