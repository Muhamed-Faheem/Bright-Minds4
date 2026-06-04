import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable,
  ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import {
  ACTIVITY_LABELS, ClassWeeklyPlanner, PlannerRow, SUBJECTS, SUBJECT_COLORS,
} from "@/data/seedData";

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

function getCurrentWeekLabel() {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return monday.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function emptyRow(): PlannerRow {
  return { id: genId(), subject: SUBJECTS[0], topics: "", learningOutcome: "" };
}

function emptyActivities(): Record<string, string> {
  const a: Record<string, string> = {};
  ACTIVITY_LABELS.forEach((l) => { a[l] = ""; });
  return a;
}

export default function PlannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { planners, addPlanner, updatePlanner, removePlanner } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const myPlanners = planners.filter((p) => p.class === (teacher?.class ?? "4S"));
  const latest = myPlanners[0] ?? null;

  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewingPlanner = myPlanners.find((p) => p.id === viewingId) ?? latest;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [weekLabel, setWeekLabel] = useState(getCurrentWeekLabel());
  const [rows, setRows] = useState<PlannerRow[]>([emptyRow()]);
  const [activities, setActivities] = useState<Record<string, string>>(emptyActivities());
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setWeekLabel(getCurrentWeekLabel());
    setRows([emptyRow()]);
    setActivities(emptyActivities());
    setShowForm(true);
  };

  const openEdit = (planner: ClassWeeklyPlanner) => {
    setEditingId(planner.id);
    setWeekLabel(planner.weekLabel);
    setRows(planner.rows.length > 0 ? planner.rows : [emptyRow()]);
    setActivities({ ...emptyActivities(), ...planner.activities });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!weekLabel.trim()) { Alert.alert("Missing Info", "Please enter a week label."); return; }
    const filledRows = rows.filter((r) => r.subject.trim() || r.topics.trim() || r.learningOutcome.trim());
    if (filledRows.length === 0) { Alert.alert("Missing Info", "Add at least one subject row."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (editingId) {
      const updated: ClassWeeklyPlanner = {
        id: editingId, weekLabel: weekLabel.trim(), rows: filledRows,
        activities, class: teacher?.class ?? "4S", publishedAt: new Date().toISOString(),
      };
      updatePlanner(updated);
      setViewingId(editingId);
    } else {
      const newPlanner: ClassWeeklyPlanner = {
        id: genId(), weekLabel: weekLabel.trim(), rows: filledRows,
        activities, class: teacher?.class ?? "4S", publishedAt: new Date().toISOString(),
      };
      addPlanner(newPlanner);
      setViewingId(newPlanner.id);
    }
    setShowForm(false);
  };

  const updateRow = (id: string, field: keyof PlannerRow, val: string) => {
    setRows((prev) => prev.map((r) => r.id === id ? { ...r, [field]: val } : r));
  };

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const removeRow = (id: string) => {
    setRows((prev) => prev.length > 1 ? prev.filter((r) => r.id !== id) : prev);
  };

  const current = viewingPlanner;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Weekly Planner 📋</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Class {teacher?.class ?? "4S"}</Text>
          </View>
          <Pressable onPress={openCreate} style={[styles.addBtn, { backgroundColor: colors.accent }]}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>New Week</Text>
          </Pressable>
        </View>

        {/* Week selector */}
        {myPlanners.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ marginBottom: 16 }}>
            {myPlanners.map((p) => {
              const active = (current?.id === p.id);
              return (
                <Pressable key={p.id} onPress={() => setViewingId(p.id)}
                  style={[styles.weekTab, { backgroundColor: active ? colors.accent : colors.card, borderColor: active ? colors.accent : colors.border }]}>
                  <Text style={[styles.weekTabText, { color: active ? "#fff" : colors.foreground }]} numberOfLines={1}>
                    {p.weekLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {!current ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ fontSize: 40, marginBottom: 8 }}>📋</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No plans yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Tap "New Week" to create this week's plan</Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {/* Planner card header */}
            <View style={[styles.plannerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.plannerHeader}>
                <View>
                  <Text style={[styles.plannerWeek, { color: colors.foreground }]}>Week of {current.weekLabel}</Text>
                  <Text style={[styles.plannerClass, { color: colors.mutedForeground }]}>Class {current.class} · {current.rows.length} subjects</Text>
                </View>
                <View style={styles.plannerActions}>
                  <Pressable onPress={() => openEdit(current)} style={[styles.actionBtn, { backgroundColor: colors.primary + "18" }]}>
                    <Ionicons name="create-outline" size={16} color={colors.primary} />
                  </Pressable>
                  {deletingId === current.id ? (
                    <>
                      <Pressable onPress={() => setDeletingId(null)} style={[styles.actionBtn, { backgroundColor: colors.muted }]}>
                        <Ionicons name="close" size={16} color={colors.mutedForeground} />
                      </Pressable>
                      <Pressable onPress={() => { removePlanner(current.id); setDeletingId(null); setViewingId(null); }} style={[styles.actionBtn, { backgroundColor: colors.destructive }]}>
                        <Ionicons name="checkmark" size={16} color="#fff" />
                      </Pressable>
                    </>
                  ) : (
                    <Pressable onPress={() => setDeletingId(current.id)} style={[styles.actionBtn, { backgroundColor: colors.destructive + "18" }]}>
                      <Ionicons name="trash-outline" size={16} color={colors.destructive} />
                    </Pressable>
                  )}
                </View>
              </View>

              {/* Table header */}
              <View style={[styles.tableHeader, { backgroundColor: colors.accent }]}>
                <Text style={[styles.thSubject, styles.thText]}>SUBJECT</Text>
                <Text style={[styles.thTopics, styles.thText]}>TOPICS</Text>
                <Text style={[styles.thOutcome, styles.thText]}>LEARNING OUTCOME</Text>
              </View>

              {/* Table rows */}
              {current.rows.map((row, idx) => {
                const subColor = SUBJECT_COLORS[row.subject] ?? colors.primary;
                const isLast = idx === current.rows.length - 1;
                return (
                  <View key={row.id} style={[styles.tableRow, { borderBottomColor: colors.border, borderBottomWidth: isLast ? 0 : 1 }]}>
                    <View style={styles.cellSubject}>
                      <View style={[styles.subjectBadge, { backgroundColor: subColor + "18" }]}>
                        <Text style={[styles.subjectBadgeText, { color: subColor }]}>{row.subject}</Text>
                      </View>
                    </View>
                    <View style={styles.cellTopics}>
                      <Text style={[styles.cellText, { color: colors.foreground }]}>{row.topics}</Text>
                    </View>
                    <View style={styles.cellOutcome}>
                      <Text style={[styles.cellText, { color: colors.foreground }]}>{row.learningOutcome}</Text>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Activities section */}
            {ACTIVITY_LABELS.some((l) => current.activities[l]) && (
              <View style={[styles.activitiesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.activitiesHeader, { backgroundColor: "#6366F1" }]}>
                  <Ionicons name="star" size={14} color="#fff" />
                  <Text style={styles.activitiesHeaderText}>Activities for the Week</Text>
                </View>
                {ACTIVITY_LABELS.map((label) => {
                  const val = current.activities[label];
                  if (!val) return null;
                  return (
                    <View key={label} style={[styles.activityRow, { borderBottomColor: colors.border }]}>
                      <Text style={[styles.activityLabel, { color: colors.primary }]}>{label}:</Text>
                      <Text style={[styles.activityValue, { color: colors.foreground }]}>{val}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Form Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
          <Pressable style={styles.overlay} onPress={() => setShowForm(false)}>
            <Pressable style={[styles.formSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <Text style={[styles.formTitle, { color: colors.foreground }]}>{editingId ? "Edit Plan" : "New Weekly Plan"}</Text>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: Platform.OS === "web" ? 520 : 480 }}>
                {/* Week label */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>WEEK</Text>
                <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="e.g. June 3, 2026" placeholderTextColor={colors.mutedForeground}
                  value={weekLabel} onChangeText={setWeekLabel} />

                {/* Subject table rows */}
                <View style={styles.rowsHeaderRow}>
                  <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECTS &amp; LEARNING</Text>
                  <Pressable onPress={addRow} style={[styles.addRowBtn, { backgroundColor: colors.primary + "18" }]}>
                    <Ionicons name="add" size={14} color={colors.primary} />
                    <Text style={[styles.addRowBtnText, { color: colors.primary }]}>Add Row</Text>
                  </Pressable>
                </View>

                {rows.map((row, idx) => (
                  <View key={row.id} style={[styles.rowCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <View style={styles.rowCardHeader}>
                      <Text style={[styles.rowNum, { color: colors.mutedForeground }]}>Row {idx + 1}</Text>
                      {rows.length > 1 && (
                        <Pressable onPress={() => removeRow(row.id)} style={styles.removeRowBtn}>
                          <Ionicons name="trash-outline" size={14} color={colors.destructive} />
                        </Pressable>
                      )}
                    </View>
                    <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>SUBJECT</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                      {SUBJECTS.map((s) => (
                        <Pressable key={s} onPress={() => updateRow(row.id, "subject", s)}
                          style={[styles.subChip, { backgroundColor: row.subject === s ? (SUBJECT_COLORS[s] ?? colors.primary) : colors.card }]}>
                          <Text style={[styles.subChipText, { color: row.subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                    <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>TOPICS</Text>
                    <TextInput style={[styles.rowInput, styles.rowMultiline, { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border }]}
                      placeholder="Topics covered this week..." placeholderTextColor={colors.mutedForeground}
                      value={row.topics} onChangeText={(v) => updateRow(row.id, "topics", v)} multiline numberOfLines={3} />
                    <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>LEARNING OUTCOME</Text>
                    <TextInput style={[styles.rowInput, styles.rowMultiline, { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border }]}
                      placeholder="What students will be able to do..." placeholderTextColor={colors.mutedForeground}
                      value={row.learningOutcome} onChangeText={(v) => updateRow(row.id, "learningOutcome", v)} multiline numberOfLines={3} />
                  </View>
                ))}

                {/* Activities */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>ACTIVITIES FOR THE WEEK</Text>
                {ACTIVITY_LABELS.map((label) => (
                  <View key={label} style={styles.activityInputRow}>
                    <Text style={[styles.activityInputLabel, { color: colors.foreground }]}>{label}</Text>
                    <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border, marginBottom: 0 }]}
                      placeholder="Optional..." placeholderTextColor={colors.mutedForeground}
                      value={activities[label] ?? ""} onChangeText={(v) => setActivities((a) => ({ ...a, [label]: v }))} />
                  </View>
                ))}

                <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: colors.accent }]}>
                  <Text style={styles.saveBtnText}>{editingId ? "Save Changes" : "Publish Plan"}</Text>
                </Pressable>
                <Pressable onPress={() => setShowForm(false)} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                </Pressable>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  weekTab: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5 },
  weekTabText: { fontSize: 12, fontFamily: "Inter_600SemiBold", maxWidth: 160 },
  emptyCard: { marginHorizontal: 16, borderRadius: 16, padding: 32, alignItems: "center", gap: 8, borderWidth: 1.5, borderStyle: "dashed" },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  plannerCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  plannerHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 14 },
  plannerWeek: { fontSize: 15, fontFamily: "Inter_700Bold" },
  plannerClass: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  plannerActions: { flexDirection: "row", gap: 6 },
  actionBtn: { width: 32, height: 32, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  tableHeader: { flexDirection: "row", paddingVertical: 9, paddingHorizontal: 10 },
  thText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  thSubject: { width: 90 },
  thTopics: { flex: 1, marginLeft: 8 },
  thOutcome: { flex: 1, marginLeft: 8 },
  tableRow: { flexDirection: "row", paddingVertical: 12, paddingHorizontal: 10 },
  cellSubject: { width: 90, justifyContent: "flex-start", paddingRight: 4 },
  cellTopics: { flex: 1, marginLeft: 8, paddingRight: 4 },
  cellOutcome: { flex: 1, marginLeft: 8 },
  subjectBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, alignSelf: "flex-start" },
  subjectBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  cellText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  activitiesCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  activitiesHeader: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 9, paddingHorizontal: 12 },
  activitiesHeaderText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  activityRow: { flexDirection: "row", gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1, flexWrap: "wrap" },
  activityLabel: { fontSize: 12, fontFamily: "Inter_700Bold", minWidth: 140 },
  activityValue: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  formSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  formTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  rowsHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, marginBottom: 8 },
  addRowBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  addRowBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  rowCard: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10 },
  rowCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  rowNum: { fontSize: 11, fontFamily: "Inter_700Bold" },
  removeRowBtn: { padding: 4 },
  rowLabel: { fontSize: 10, fontFamily: "Inter_700Bold", marginBottom: 4, letterSpacing: 0.5 },
  subChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginRight: 6 },
  subChipText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  rowInput: { borderRadius: 10, borderWidth: 1, padding: 10, fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 8 },
  rowMultiline: { minHeight: 64, textAlignVertical: "top" },
  activityInputRow: { marginBottom: 10 },
  activityInputLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 5 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
});
