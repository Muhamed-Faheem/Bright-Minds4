import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SUBJECT_COLORS } from "@/data/seedData";

export default function StudentPlannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { planners } = useData();

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 60 : 110);

  const myPlanners = planners.filter((p) => p.class === "4S");
  const [viewingId, setViewingId] = useState<string | null>(null);
  const current = myPlanners.find((p) => p.id === viewingId) ?? myPlanners[0] ?? null;

  const hasActivities = current
    ? Object.entries(current.activities).some(([, v]) => v.trim())
    : false;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: topPt + 8, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Weekly Plan 📋</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Class 4S · What we&apos;re learning this week
          </Text>
        </View>

        {/* Week selector */}
        {myPlanners.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            style={{ marginBottom: 14 }}
          >
            {myPlanners.map((p) => {
              const active = current?.id === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setViewingId(p.id)}
                  style={[
                    styles.weekTab,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[styles.weekTabText, { color: active ? "#fff" : colors.foreground }]}
                    numberOfLines={1}
                  >
                    {p.weekLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {!current ? (
          <View
            style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 40, marginBottom: 8 }}>📋</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No plan yet</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Your teacher hasn&apos;t published this week&apos;s plan yet
            </Text>
          </View>
        ) : (
          <View style={styles.contentWrapper}>
            {/* Week banner */}
            <View
              style={[
                styles.weekBanner,
                {
                  backgroundColor: colors.primary + "15",
                  borderColor: colors.primary + "30",
                  marginBottom: 12,
                },
              ]}
            >
              <Ionicons name="calendar-outline" size={16} color={colors.primary} />
              <Text style={[styles.weekBannerText, { color: colors.primary }]}>
                Week of {current.weekLabel}
              </Text>
            </View>

            {/* One card per subject — full width, all text visible */}
            {current.rows.map((row) => {
              const subColor = SUBJECT_COLORS[row.subject] ?? colors.primary;
              return (
                <View
                  key={row.id}
                  style={[
                    styles.subjectCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      marginBottom: 12,
                    },
                  ]}
                >
                  {/* Colored subject header */}
                  <View style={[styles.subjectBar, { backgroundColor: subColor }]}>
                    <Text style={styles.subjectBarText}>{row.subject || "Subject"}</Text>
                  </View>

                  {/* Topics */}
                  {!!row.topics && (
                    <View style={[styles.fieldBlock, { borderBottomColor: colors.border }]}>
                      <View style={styles.fieldLabelRow}>
                        <Ionicons name="book-outline" size={13} color={subColor} />
                        <Text style={[styles.fieldLabel, { color: subColor }]}>Topics</Text>
                      </View>
                      <Text style={[styles.fieldValue, { color: colors.foreground }]}>
                        {row.topics}
                      </Text>
                    </View>
                  )}

                  {/* Learning Outcome */}
                  {!!row.learningOutcome && (
                    <View style={styles.fieldBlock}>
                      <View style={styles.fieldLabelRow}>
                        <Ionicons name="checkmark-circle-outline" size={13} color={subColor} />
                        <Text style={[styles.fieldLabel, { color: subColor }]}>
                          Learning Outcome
                        </Text>
                      </View>
                      <Text style={[styles.fieldValue, { color: colors.foreground }]}>
                        {row.learningOutcome}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}

            {/* Activities for the Week */}
            {hasActivities && (
              <View
                style={[
                  styles.activitiesCard,
                  { backgroundColor: colors.card, borderColor: colors.border, marginBottom: 12 },
                ]}
              >
                <View style={[styles.activitiesHeader, { backgroundColor: colors.accent }]}>
                  <Ionicons name="star" size={14} color="#fff" />
                  <Text style={styles.activitiesHeaderText}>Activities for the Week</Text>
                </View>

                {/* 2-column col headers */}
                <View style={[styles.actColHeader, { backgroundColor: colors.muted }]}>
                  <Text style={[styles.actColHeaderText, { color: colors.mutedForeground }]}>
                    ACTIVITY
                  </Text>
                  <Text
                    style={[
                      styles.actColHeaderText,
                      styles.actColHeaderWide,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    DETAILS
                  </Text>
                </View>

                {Object.entries(current.activities)
                  .filter(([, v]) => v.trim())
                  .map(([label, value], idx, arr) => (
                    <View
                      key={label}
                      style={[
                        styles.activityRow,
                        {
                          borderBottomColor: colors.border,
                          borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                        },
                      ]}
                    >
                      <Text style={[styles.activityLabel, { color: colors.primary }]}>
                        {label}
                      </Text>
                      <Text style={[styles.activityValue, { color: colors.foreground }]}>
                        {value}
                      </Text>
                    </View>
                  ))}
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
  headerRow: { paddingHorizontal: 16, marginBottom: 14 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  weekTab: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5 },
  weekTabText: { fontSize: 12, fontFamily: "Inter_600SemiBold", maxWidth: 160 },
  emptyCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  contentWrapper: { paddingHorizontal: 16 },
  weekBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  weekBannerText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subjectCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  subjectBar: { paddingHorizontal: 14, paddingVertical: 11 },
  subjectBarText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold", letterSpacing: 0.3 },
  fieldBlock: { padding: 14, borderBottomWidth: 1 },
  fieldLabelRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 7 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.4 },
  fieldValue: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  activitiesCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  activitiesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  activitiesHeaderText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  actColHeader: { flexDirection: "row", paddingHorizontal: 12, paddingVertical: 8 },
  actColHeaderText: { flex: 1, fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.4 },
  actColHeaderWide: { flex: 2 },
  activityRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  activityLabel: { flex: 1, fontSize: 13, fontFamily: "Inter_700Bold", lineHeight: 20 },
  activityValue: { flex: 2, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
