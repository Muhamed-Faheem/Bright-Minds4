import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { ACTIVITY_LABELS, SUBJECT_COLORS } from "@/data/seedData";

export default function StudentPlannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { planners } = useData();

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const myPlanners = planners.filter((p) => p.class === "4S");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const current = myPlanners.find((p) => p.id === viewingId) ?? myPlanners[0] ?? null;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Weekly Plan 📋</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Class 4S · Teaching &amp; Learning</Text>
          </View>
        </View>

        {/* Week selector */}
        {myPlanners.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ marginBottom: 16 }}>
            {myPlanners.map((p) => {
              const active = current?.id === p.id;
              return (
                <Pressable key={p.id} onPress={() => setViewingId(p.id)}
                  style={[styles.weekTab, { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border }]}>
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
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No plan yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Your teacher hasn't published a plan for this week yet</Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {/* Week label banner */}
            <View style={[styles.weekBanner, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "33" }]}>
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <Text style={[styles.weekBannerText, { color: colors.primary }]}>Week of {current.weekLabel}</Text>
            </View>

            {/* Subject/Topics/Outcome table */}
            <View style={[styles.tableCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.tableHeader, { backgroundColor: colors.primary }]}>
                <Text style={[styles.thSubject, styles.thText]}>SUBJECT</Text>
                <Text style={[styles.thTopics, styles.thText]}>TOPICS</Text>
                <Text style={[styles.thOutcome, styles.thText]}>LEARNING OUTCOME</Text>
              </View>

              {current.rows.map((row, idx) => {
                const subColor = SUBJECT_COLORS[row.subject] ?? colors.primary;
                const isLast = idx === current.rows.length - 1;
                const isEven = idx % 2 === 0;
                return (
                  <View key={row.id}
                    style={[styles.tableRow, { borderBottomColor: colors.border, borderBottomWidth: isLast ? 0 : 1, backgroundColor: isEven ? colors.card : colors.muted + "60" }]}>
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
                <View style={[styles.activitiesHeader, { backgroundColor: colors.accent }]}>
                  <Ionicons name="star" size={14} color="#fff" />
                  <Text style={styles.activitiesHeaderText}>Activities for the Week</Text>
                </View>
                {ACTIVITY_LABELS.map((label) => {
                  const val = current.activities[label];
                  if (!val) return null;
                  return (
                    <View key={label} style={[styles.activityRow, { borderBottomColor: colors.border }]}>
                      <View style={[styles.activityDot, { backgroundColor: colors.accent }]} />
                      <Text style={[styles.activityLabel, { color: colors.foreground }]}>
                        <Text style={{ fontFamily: "Inter_700Bold" }}>{label}:</Text>
                        {"  "}{val}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  weekTab: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5 },
  weekTabText: { fontSize: 12, fontFamily: "Inter_600SemiBold", maxWidth: 160 },
  emptyCard: { marginHorizontal: 16, borderRadius: 16, padding: 32, alignItems: "center", gap: 8, borderWidth: 1.5, borderStyle: "dashed" },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  weekBanner: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 12 },
  weekBannerText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  tableCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  tableHeader: { flexDirection: "row", paddingVertical: 10, paddingHorizontal: 10 },
  thText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  thSubject: { width: 88 },
  thTopics: { flex: 1, marginLeft: 8 },
  thOutcome: { flex: 1, marginLeft: 8 },
  tableRow: { flexDirection: "row", paddingVertical: 13, paddingHorizontal: 10 },
  cellSubject: { width: 88, justifyContent: "flex-start", paddingRight: 4 },
  cellTopics: { flex: 1, marginLeft: 8, paddingRight: 4 },
  cellOutcome: { flex: 1, marginLeft: 8 },
  subjectBadge: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5, alignSelf: "flex-start" },
  subjectBadgeText: { fontSize: 10, fontFamily: "Inter_700Bold" },
  cellText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  activitiesCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden", marginBottom: 14 },
  activitiesHeader: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, paddingHorizontal: 12 },
  activitiesHeaderText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  activityRow: { flexDirection: "row", alignItems: "flex-start", gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1 },
  activityDot: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
  activityLabel: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
});
