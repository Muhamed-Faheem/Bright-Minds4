import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SEED_STUDENTS, SUBJECT_COLORS } from "@/data/seedData";

const RANK_EMOJIS = ["🥇", "🥈", "🥉"];

export default function ParentProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { leaderboard, quizzes } = useData();

  const parent = user?.role === "parent" ? user : null;
  const child = SEED_STUDENTS.find((s) => s.id === parent?.childId);
  const sorted = [...leaderboard].sort((a, b) => b.points - a.points);
  const myRank = sorted.findIndex((s) => s.id === child?.id) + 1;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const subjectQuizzes = quizzes.reduce<Record<string, number>>((acc, q) => {
    acc[q.subject] = (acc[q.subject] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Progress 📊</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        {child?.name}'s academic overview
      </Text>

      {/* Points Card */}
      <View style={[styles.pointsCard, { backgroundColor: colors.primary }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.pointsLabel}>Total Points Earned</Text>
          <Text style={styles.pointsValue}>⭐ {child?.points ?? 0}</Text>
          <Text style={styles.pointsRank}>Class Rank: #{myRank} of {sorted.length}</Text>
        </View>
        <Text style={{ fontSize: 50 }}>{child?.avatar ?? "🧑"}</Text>
      </View>

      {/* Badges */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Badges Earned</Text>
        {(child?.badges.length ?? 0) === 0 ? (
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No badges yet — keep going!</Text>
        ) : (
          <View style={styles.badgesGrid}>
            {child?.badges.map((badge) => (
              <View key={badge} style={[styles.badgeCard, { backgroundColor: colors.accent + "22", borderColor: colors.accent }]}>
                <Text style={styles.badgeEmoji}>🏅</Text>
                <Text style={[styles.badgeName, { color: colors.accent }]}>{badge}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Class Leaderboard */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Class Leaderboard</Text>
        {sorted.map((student, i) => {
          const isChild = student.id === child?.id;
          return (
            <View
              key={student.id}
              style={[
                styles.leaderRow,
                {
                  backgroundColor: isChild ? colors.accent + "22" : colors.card,
                  borderColor: isChild ? colors.accent : "transparent",
                },
              ]}
            >
              <Text style={styles.rankCell}>{RANK_EMOJIS[i] ?? `${i + 1}`}</Text>
              <Text style={styles.avatarCell}>{student.avatar}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.studentName, { color: colors.foreground }]}>
                  {student.name}{isChild ? " 👈 Your child" : ""}
                </Text>
                <Text style={[styles.studentPts, { color: colors.mutedForeground }]}>
                  ⭐ {student.points} pts
                </Text>
              </View>
              {isChild && (
                <View style={[styles.youBadge, { backgroundColor: colors.accent }]}>
                  <Text style={styles.youBadgeText}>#{i + 1}</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {/* Available Quizzes */}
      <View style={styles.sectionBlock}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Available Quizzes by Subject</Text>
        {Object.entries(subjectQuizzes).map(([subject, count]) => {
          const color = SUBJECT_COLORS[subject] ?? colors.primary;
          return (
            <View key={subject} style={[styles.quizSubjectRow, { backgroundColor: colors.card }]}>
              <View style={[styles.quizDot, { backgroundColor: color }]} />
              <Text style={[styles.quizSubject, { color: colors.foreground }]}>{subject}</Text>
              <View style={[styles.quizCountBadge, { backgroundColor: color + "22" }]}>
                <Text style={[styles.quizCount, { color }]}>{count} quiz{count !== 1 ? "zes" : ""}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 20 },
  pointsCard: { borderRadius: 20, padding: 20, flexDirection: "row", alignItems: "center", marginBottom: 24 },
  pointsLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  pointsValue: { color: "#fff", fontSize: 32, fontFamily: "Inter_700Bold", marginVertical: 4 },
  pointsRank: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_500Medium" },
  sectionBlock: { marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  badgesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badgeCard: {
    borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 10,
    alignItems: "center", flexDirection: "row", gap: 6,
  },
  badgeEmoji: { fontSize: 18 },
  badgeName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  leaderRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, padding: 10, marginBottom: 8, borderWidth: 1.5,
  },
  rankCell: { width: 32, fontSize: 18, textAlign: "center" },
  avatarCell: { fontSize: 26, marginHorizontal: 8 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentPts: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  youBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  youBadgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  quizSubjectRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, padding: 12, marginBottom: 8,
  },
  quizDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  quizSubject: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  quizCountBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  quizCount: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
