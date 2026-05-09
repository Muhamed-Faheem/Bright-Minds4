import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform,
  Pressable, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Homework, SUBJECT_COLORS } from "@/data/seedData";

function getDaysUntil(dateStr: string) {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function HomeworkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updatePoints } = useAuth();
  const { homework, submitHomework } = useData();
  const student = user?.role === "student" ? user : null;

  const [selected, setSelected] = useState<Homework | null>(null);
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  const filtered = homework.filter((hw) => {
    const done = hw.submissions.some((s) => s.studentId === student?.id);
    if (filter === "pending") return !done;
    if (filter === "done") return done;
    return true;
  });

  const handleSubmit = () => {
    if (!student || !selected) return;
    Keyboard.dismiss();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    submitHomework(selected.id, student.id, student.name, note);
    updatePoints((student.points ?? 0) + 30);
    setSelected(null);
    setNote("");
    Alert.alert("Submitted! 🎉", "You earned +30 points for submitting your homework!");
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>Homework 📚</Text>
            <View style={styles.filterRow}>
              {(["all", "pending", "done"] as const).map((f) => (
                <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterBtn, filter === f && { backgroundColor: colors.primary }]}>
                  <Text style={[styles.filterText, { color: filter === f ? "#fff" : colors.mutedForeground }]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
        renderItem={({ item }) => {
          const done = item.submissions.some((s) => s.studentId === student?.id);
          const daysLeft = getDaysUntil(item.dueDate);
          const overdue = daysLeft < 0;
          const urgentColor = overdue ? colors.destructive : daysLeft <= 1 ? colors.warning : colors.success;
          const subjectColor = SUBJECT_COLORS[item.subject] ?? colors.primary;
          return (
            <Pressable
              onPress={() => { if (!done) { setSelected(item); setNote(""); } }}
              style={[styles.hwCard, { backgroundColor: colors.card, borderLeftColor: subjectColor }]}
            >
              <View style={styles.hwTop}>
                <View style={[styles.subjectTag, { backgroundColor: subjectColor + "22" }]}>
                  <Text style={[styles.subjectTagText, { color: subjectColor }]}>{item.subject}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: done ? colors.success + "22" : urgentColor + "22" }]}>
                  <Text style={[styles.statusText, { color: done ? colors.success : urgentColor }]}>
                    {done ? "✓ Done" : overdue ? "Overdue" : daysLeft === 0 ? "Due today" : `${daysLeft}d left`}
                  </Text>
                </View>
              </View>
              <Text style={[styles.hwTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.hwInstructions, { color: colors.mutedForeground }]} numberOfLines={2}>{item.instructions}</Text>
              <View style={styles.hwFooterRow}>
                <Ionicons name="calendar-outline" size={12} color={colors.mutedForeground} />
                <Text style={[styles.hwDue, { color: colors.mutedForeground }]}>
                  {new Date(item.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </Text>
                {!done && (
                  <View style={[styles.submitRow, { borderColor: colors.border }]}>
                    <Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />
                    <Text style={[styles.submitHint, { color: colors.primary }]}>Tap to submit</Text>
                  </View>
                )}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No homework here!</Text>
          </View>
        }
      />

      {/* Submit Modal with keyboard handling */}
      <Modal visible={!!selected} animationType="slide" transparent onRequestClose={() => setSelected(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={() => {}}>
                <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: colors.foreground }]}>Submit Homework</Text>
                    <Pressable onPress={() => { Keyboard.dismiss(); setSelected(null); }}>
                      <Ionicons name="close" size={22} color={colors.foreground} />
                    </Pressable>
                  </View>
                  <Text style={[styles.modalSubject, { color: colors.mutedForeground }]}>{selected?.title}</Text>
                  <Text style={[styles.modalInstructions, { color: colors.foreground }]} numberOfLines={3}>{selected?.instructions}</Text>
                  <Text style={[styles.noteLabel, { color: colors.mutedForeground }]}>Add a note (optional)</Text>
                  <TextInput
                    style={[styles.noteInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                    placeholder="E.g. Completed all questions!"
                    placeholderTextColor={colors.mutedForeground}
                    value={note}
                    onChangeText={setNote}
                    multiline
                    numberOfLines={3}
                    blurOnSubmit={false}
                    returnKeyType="done"
                    onSubmitEditing={Keyboard.dismiss}
                  />
                  <View style={styles.modalBtns}>
                    <Pressable onPress={() => { Keyboard.dismiss(); setSelected(null); setNote(""); }} style={[styles.cancelBtn, { borderColor: colors.border }]}>
                      <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
                    </Pressable>
                    <Pressable onPress={handleSubmit} style={[styles.confirmBtn, { backgroundColor: colors.primary }]}>
                      <Text style={styles.confirmText}>Submit +30pts 🎉</Text>
                    </Pressable>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 16 },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  filterBtn: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "#E0E7FF" },
  filterText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  hwCard: { borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 1 },
  hwTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  subjectTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subjectTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  hwTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  hwInstructions: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  hwFooterRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8, flexWrap: "wrap" },
  hwDue: { fontSize: 12, fontFamily: "Inter_500Medium", marginRight: 8 },
  submitRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  submitHint: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 16, fontFamily: "Inter_500Medium" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  modalSubject: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 10 },
  modalInstructions: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 16 },
  noteLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  noteInput: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", minHeight: 80, marginBottom: 20, textAlignVertical: "top" },
  modalBtns: { flexDirection: "row", gap: 12 },
  cancelBtn: { flex: 1, borderRadius: 12, borderWidth: 1.5, paddingVertical: 14, alignItems: "center" },
  cancelText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  confirmBtn: { flex: 2, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  confirmText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
});
