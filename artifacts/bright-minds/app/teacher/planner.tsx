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
import { ClassWeeklyPlanner, PlannerRow } from "@/data/seedData";

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

function getCurrentWeekLabel() {
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return monday.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function emptyRow(): PlannerRow {
  return { id: genId(), subject: "", topics: "", learningOutcome: "" };
}

interface ActivityRow { id: string; label: string; value: string; }
function emptyActivityRow(): ActivityRow { return { id: genId(), label: "", value: "" }; }

function activitiesToRows(activities: Record<string, string>): ActivityRow[] {
  return Object.entries(activities).map(([label, value]) => ({ id: genId(), label, value }));
}

function rowsToActivities(rows: ActivityRow[]): Record<string, string> {
  const result: Record<string, string> = {};
  rows.forEach((r) => { if (r.label.trim()) result[r.label.trim()] = r.value; });
  return result;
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

  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewingPlanner = myPlanners.find((p) => p.id === viewingId) ?? myPlanners[0] ?? null;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [weekLabel, setWeekLabel] = useState(getCurrentWeekLabel());
  const [rows, setRows] = useState<PlannerRow[]>([emptyRow()]);
  const [activityRows, setActivityRows] = useState<ActivityRow[]>([emptyActivityRow()]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setWeekLabel(getCurrentWeekLabel());
    setRows([emptyRow()]);
    setActivityRows([emptyActivityRow()]);
    setShowForm(true);
  };

  const openEdit = (planner: ClassWeeklyPlanner) => {
    setEditingId(planner.id);
    setWeekLabel(planner.weekLabel);
    setRows(planner.rows.length > 0 ? planner.rows : [emptyRow()]);
    const existing = activitiesToRows(planner.activities);
    setActivityRows(existing.length > 0 ? existing : [emptyActivityRow()]);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!weekLabel.trim()) { Alert.alert("Missing Info", "Please enter a week label."); return; }
    const filledRows = rows.filter((r) => r.subject.trim() || r.topics.trim() || r.learningOutcome.trim());
    if (filledRows.length === 0) { Alert.alert("Missing Info", "Add at least one subject row."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const activities = rowsToActivities(activityRows);
    if (editingId) {
      updatePlanner({ id: editingId, weekLabel: weekLabel.trim(), rows: filledRows, activities, class: teacher?.class ?? "4S", publishedAt: new Date().toISOString() });
      setViewingId(editingId);
    } else {
      const newPlanner: ClassWeeklyPlanner = { id: genId(), weekLabel: weekLabel.trim(), rows: filledRows, activities, class: teacher?.class ?? "4S", publishedAt: new Date().toISOString() };
      addPlanner(newPlanner);
      setViewingId(newPlanner.id);
    }
    setShowForm(false);
  };

  const updateRow = (id: string, field: keyof PlannerRow, val: string) => {
    setRows((prev) => prev.map((r) => r.id === id ? { ...r, [field]: val } : r));
  };
  const addRow = () => setRows((prev) => [...prev, emptyRow()]);
  const removeRow = (id: string) => { setRows((prev) => prev.length > 1 ? prev.filter((r) => r.id !== id) : prev); };

  const updateActivityRow = (id: string, field: "label" | "value", val: string) => {
    setActivityRows((prev) => prev.map((r) => r.id === id ? { ...r, [field]: val } : r));
  };
  const addActivityRow = () => setActivityRows((prev) => [...prev, emptyActivityRow()]);
  const removeActivityRow = (id: string) => { setActivityRows((prev) => prev.length > 1 ? prev.filter((r) => r.id !== id) : prev); };

  const current = viewingPlanner;
  const hasActivities = current && Object.keys(current.activities).length > 0;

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

        {/* Week selector tabs */}
        {myPlanners.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ marginBottom: 16 }}>
            {myPlanners.map((p) => {
              const active = current?.id === p.id;
              return (
                <Pressable key={p.id} onPress={() => setViewingId(p.id)}
                  style={[styles.weekTab, { backgroundColor: active ? colors.accent : colors.card, borderColor: active ? colors.accent : colors.border }]}>
                  <Text style={[styles.weekTabText, { color: active ? "#fff" : colors.foreground }]} numberOfLines={1}>{p.weekLabel}</Text>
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

            {/* Plan header card */}
            <View style={[styles.plannerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.plannerHeader}>
                <View style={{ flex: 1 }}>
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
                      <Pressable onPress={() => { removePlanner(current.id); setDeletingId(null); setViewingId(null); }}
                        style={[styles.actionBtn, { backgroundColor: colors.destructive }]}>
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
                const isLast = idx === current.rows.length - 1;
                const isEven = idx % 2 === 0;
                return (
                  <View key={row.id}
                    style={[styles.tableRow, { borderBottomColor: colors.border, borderBottomWidth: isLast ? 0 : 1, backgroundColor: isEven ? colors.card : colors.muted + "50" }]}>
                    <View style={styles.cellSubject}>
                      <Text style={[styles.subjectText, { color: colors.primary }]}>{row.subject}</Text>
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
            {hasActivities && (
              <View style={[styles.activitiesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.activitiesHeader, { backgroundColor: "#6366F1" }]}>
                  <Ionicons name="star" size={14} color="#fff" />
                  <Text style={styles.activitiesHeaderText}>Activities for the Week</Text>
                </View>
                {/* 2-col header */}
                <View style={[styles.actColHeader, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.actColHeaderText, { color: colors.mutedForeground, flex: 1 }]}>ACTIVITY</Text>
                  <Text style={[styles.actColHeaderText, { color: colors.mutedForeground, flex: 2 }]}>DETAILS</Text>
                </View>
                {Object.entries(current.activities).map(([label, value], idx, arr) => (
                  <View key={label}
                    style={[styles.activityRow, { borderBottomColor: colors.border, borderBottomWidth: idx === arr.length - 1 ? 0 : 1 }]}>
                    <Text style={[styles.activityLabel, { color: colors.primary, flex: 1 }]}>{label}</Text>
                    <Text style={[styles.activityValue, { color: colors.foreground, flex: 2 }]}>{value}</Text>
                  </View>
                ))}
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

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: Platform.OS === "web" ? 540 : 500 }}>

                {/* Week label */}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>WEEK</Text>
                <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder="e.g. June 3, 2026" placeholderTextColor={colors.mutedForeground}
                  value={weekLabel} onChangeText={setWeekLabel} />

                {/* Subject rows */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 0 }]}>SUBJECTS &amp; LEARNING</Text>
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
                    <TextInput style={[styles.rowInput, { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border, marginBottom: 8 }]}
                      placeholder="e.g. Mathematics, Science..." placeholderTextColor={colors.mutedForeground}
                      value={row.subject} onChangeText={(v) => updateRow(row.id, "subject", v)} />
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

                {/* Activities — dynamic 2-column */}
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 0 }]}>ACTIVITIES FOR THE WEEK</Text>
                  <Pressable onPress={addActivityRow} style={[styles.addRowBtn, { backgroundColor: "#6366F120" }]}>
                    <Ionicons name="add" size={14} color="#6366F1" />
                    <Text style={[styles.addRowBtnText, { color: "#6366F1" }]}>Add Row</Text>
                  </Pressable>
                </View>

                {/* Column headers */}
                <View style={[styles.actFormHeader, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Text style={[styles.actFormHeaderText, { color: colors.mutedForeground }]}>ACTIVITY</Text>
                  <Text style={[{ ...styles.actFormHeaderText, flex: 2 }, { color: colors.mutedForeground }]}>DETAILS</Text>
                  <View style={{ width: 28 }} />
                </View>

                {activityRows.map((ar) => (
                  <View key={ar.id} style={[styles.actFormRow, { borderColor: colors.border }]}>
                    <TextInput style={[styles.actFormInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                      placeholder="Activity name" placeholderTextColor={colors.mutedForeground}
                      value={ar.label} onChangeText={(v) => updateActivityRow(ar.id, "label", v)} />
                    <TextInput style={[styles.actFormInput, styles.actFormInputWide, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                      placeholder="Details..." placeholderTextColor={colors.mutedForeground}
                      value={ar.value} onChangeText={(v) => updateActivityRow(ar.id, "value", v)} multiline />
                    <Pressable onPress={() => removeActivityRow(ar.id)} style={styles.actRemoveBtn}>
                      <Ionicons name="close-circle" size={20} color={activityRows.length > 1 ? colors.destructive : colors.border} />
                    </Pressable>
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
  thSubject: { width: 80 },
  thTopics: { flex: 1, marginLeft: 6 },
  thOutcome: { flex: 1, marginLeft: 6 },
  tableRow: { flexDirection: "row", paddingVertical: 12, paddingHorizontal: 10 },
  cellSubject: { width: 80, justifyContent: "flex-start", paddingRight: 4 },
  cellTopics: { flex: 1, marginLeft: 6, paddingRight: 4 },
  cellOutcome: { flex: 1, marginLeft: 6 },
  subjectText: { fontSize: 11, fontFamily: "Inter_700Bold", lineHeight: 16 },
  cellText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  activitiesCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  activitiesHeader: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 9, paddingHorizontal: 12 },
  activitiesHeaderText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  actColHeader: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 7 },
  actColHeaderText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.4 },
  activityRow: { flexDirection: "row", gap: 10, paddingHorizontal: 12, paddingVertical: 10 },
  activityLabel: { fontSize: 12, fontFamily: "Inter_700Bold", lineHeight: 18 },
  activityValue: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  formSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  formTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 16, marginBottom: 8 },
  addRowBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  addRowBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  rowCard: { borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 10 },
  rowCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  rowNum: { fontSize: 11, fontFamily: "Inter_700Bold" },
  removeRowBtn: { padding: 4 },
  rowLabel: { fontSize: 10, fontFamily: "Inter_700Bold", marginBottom: 4, letterSpacing: 0.5 },
  rowInput: { borderRadius: 10, borderWidth: 1, padding: 10, fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 8 },
  rowMultiline: { minHeight: 64, textAlignVertical: "top" },
  actFormHeader: { flexDirection: "row", borderTopLeftRadius: 10, borderTopRightRadius: 10, borderWidth: 1, borderBottomWidth: 0, paddingHorizontal: 10, paddingVertical: 7 },
  actFormHeaderText: { flex: 1, fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.4 },
  actFormRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, borderWidth: 1, borderTopWidth: 0, paddingHorizontal: 8, paddingVertical: 8, marginBottom: 0 },
  actFormInput: { flex: 1, borderRadius: 8, borderWidth: 1, padding: 8, fontSize: 13, fontFamily: "Inter_400Regular" },
  actFormInputWide: { flex: 2, minHeight: 44, textAlignVertical: "top" },
  actRemoveBtn: { paddingTop: 10 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
});
