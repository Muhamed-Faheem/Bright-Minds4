import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SUBJECT_COLORS } from "@/data/seedData";

function getDaysUntil(dateStr: string) {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function ParentHomeworkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { homework } = useData();

  const parent = user?.role === "parent" ? user : null;
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  const classHomework = homework.filter((hw) => hw.class === "4S");

  const filtered = classHomework.filter((hw) => {
    const done = hw.submissions.some((s) => s.studentId === parent?.childId);
    if (filter === "pending") return !done;
    if (filter === "done") return done;
    return true;
  });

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
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Class 4S assignments
            </Text>
            <View style={styles.filterRow}>
              {(["all", "pending", "done"] as const).map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  style={[
                    styles.filterBtn,
                    { backgroundColor: filter === f ? colors.accent : colors.muted },
                  ]}
                >
                  <Text style={[styles.filterText, { color: filter === f ? "#fff" : colors.mutedForeground }]}>
                    {f === "all" ? "All" : f === "pending" ? "Pending" : "Submitted"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
        renderItem={({ item }) => {
          const done = item.submissions.some((s) => s.studentId === parent?.childId);
          const daysLeft = getDaysUntil(item.dueDate);
          const overdue = daysLeft < 0;
          const statusColor = done ? colors.success : overdue ? colors.destructive : daysLeft <= 1 ? colors.warning : colors.sky;
          const subColor = SUBJECT_COLORS[item.subject] ?? colors.primary;
          const submission = item.submissions.find((s) => s.studentId === parent?.childId);

          return (
            <View style={[styles.hwCard, { backgroundColor: colors.card, borderLeftColor: subColor }]}>
              <View style={styles.hwTop}>
                <View style={[styles.subTag, { backgroundColor: subColor + "22" }]}>
                  <Text style={[styles.subTagText, { color: subColor }]}>{item.subject}</Text>
                </View>
                <View style={[styles.statusTag, { backgroundColor: statusColor + "22" }]}>
                  <Ionicons
                    name={done ? "checkmark-circle" : overdue ? "alert-circle" : "time-outline"}
                    size={12}
                    color={statusColor}
                  />
                  <Text style={[styles.statusText, { color: statusColor }]}>
                    {done ? "Submitted" : overdue ? "Overdue!" : daysLeft === 0 ? "Due today" : `${daysLeft}d left`}
                  </Text>
                </View>
              </View>

              <Text style={[styles.hwTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.hwInstr, { color: colors.mutedForeground }]} numberOfLines={2}>
                {item.instructions}
              </Text>

              <View style={styles.hwFooter}>
                <Ionicons name="calendar-outline" size={12} color={colors.mutedForeground} />
                <Text style={[styles.hwDue, { color: colors.mutedForeground }]}>
                  Due: {new Date(item.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </Text>
              </View>

              {submission && (
                <View style={[styles.submissionNote, { backgroundColor: colors.success + "18" }]}>
                  <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                  <Text style={[styles.submissionNoteText, { color: colors.success }]}>
                    Submitted: {submission.note || "No note"}
                  </Text>
                </View>
              )}

              {!done && !overdue && (
                <View style={[styles.reminderRow, { backgroundColor: colors.warning + "18" }]}>
                  <Ionicons name="notifications-outline" size={14} color={colors.warning} />
                  <Text style={[styles.reminderText, { color: colors.warning }]}>
                    Remind your child to complete this
                  </Text>
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {filter === "done" ? "No submitted homework yet" : "No pending homework!"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 14 },
  filterRow: { flexDirection: "row", gap: 8, marginBottom: 16 },
  filterBtn: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  filterText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  hwCard: {
    borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  hwTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  subTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  statusTag: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  hwTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  hwInstr: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 8 },
  hwFooter: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 8 },
  hwDue: { fontSize: 12, fontFamily: "Inter_400Regular" },
  submissionNote: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 8, padding: 8, marginTop: 4,
  },
  submissionNoteText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  reminderRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    borderRadius: 8, padding: 8, marginTop: 4,
  },
  reminderText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium", textAlign: "center" },
});
