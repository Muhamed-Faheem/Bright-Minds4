import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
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

export default function ParentDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { homework, quizzes, getTodayTimetable } = useData();

  const parent = user?.role === "parent" ? user : null;
  const child = SEED_STUDENTS.find((s) => s.id === parent?.childId);
  const todayClasses = getTodayTimetable().slice(0, 3);
  const childHomework = homework.filter((hw) => hw.class === "4S");
  const submittedHW = childHomework.filter((hw) =>
    hw.submissions.some((s) => s.studentId === parent?.childId)
  );
  const pendingHW = childHomework.length - submittedHW.length;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace("/login");
  };

  const completionPct = childHomework.length > 0
    ? Math.round((submittedHW.length / childHomework.length) * 100)
    : 0;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.hero, { backgroundColor: colors.accent }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroGreet}>Parent View 👨‍👩‍👦</Text>
          <Text style={styles.heroChild}>{child?.name ?? parent?.childName}</Text>
          <Text style={styles.heroClass}>Grade 4 • Class 4S</Text>
        </View>
        <View style={styles.childAvatarCircle}>
          <Text style={styles.childAvatarText}>{child?.avatar ?? "🧑"}</Text>
        </View>
        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.85)" />
        </Pressable>
      </View>

      {/* Child Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: colors.primary + "18" }]}>
          <Text style={[styles.statValue, { color: colors.primary }]}>⭐ {child?.points ?? 0}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Points</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.purple + "18" }]}>
          <Text style={[styles.statValue, { color: colors.purple }]}>#{child?.rank ?? "–"}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Class Rank</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.success + "18" }]}>
          <Text style={[styles.statValue, { color: colors.success }]}>{submittedHW.length}/{childHomework.length}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>HW Done</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.sky + "18" }]}>
          <Text style={[styles.statValue, { color: colors.sky }]}>{quizzes.length}</Text>
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Quizzes</Text>
        </View>
      </View>

      {/* Homework Progress */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Homework Progress</Text>
        <View style={[styles.progressCard, { backgroundColor: colors.card }]}>
          <View style={styles.progressTop}>
            <Text style={[styles.progressPct, { color: completionPct >= 70 ? colors.success : completionPct >= 40 ? colors.warning : colors.destructive }]}>
              {completionPct}%
            </Text>
            <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>completed</Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, {
              width: `${completionPct}%`,
              backgroundColor: completionPct >= 70 ? colors.success : completionPct >= 40 ? colors.warning : colors.destructive,
            }]} />
          </View>
          <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>
            {submittedHW.length} submitted · {pendingHW} pending
          </Text>
        </View>
      </View>

      {/* Badges */}
      {child && child.badges.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Achievements 🏅</Text>
          <View style={styles.badgesRow}>
            {child.badges.map((badge) => (
              <View key={badge} style={[styles.badge, { backgroundColor: colors.accent + "22", borderColor: colors.accent }]}>
                <Text style={[styles.badgeText, { color: colors.accent }]}>🏅 {badge}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Today's Schedule */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Classes</Text>
          <Pressable onPress={() => router.push("/parent/timetable" as any)}>
            <Text style={[styles.seeAll, { color: colors.accent }]}>Full schedule</Text>
          </Pressable>
        </View>
        {todayClasses.map((entry) => (
          <View key={entry.id} style={[styles.classCard, { backgroundColor: colors.card }]}>
            <View style={[styles.classDot, { backgroundColor: SUBJECT_COLORS[entry.subject] ?? colors.primary }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.classSubject, { color: colors.foreground }]}>{entry.subject}</Text>
              <Text style={[styles.classMeta, { color: colors.mutedForeground }]}>{entry.time} · {entry.room}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Pending Homework Alert */}
      {pendingHW > 0 && (
        <Pressable
          onPress={() => router.push("/parent/homework" as any)}
          style={[styles.alertBanner, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}
        >
          <Ionicons name="alert-circle" size={22} color={colors.warning} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.alertTitle, { color: colors.warning }]}>
              {pendingHW} homework not yet submitted
            </Text>
            <Text style={[styles.alertSub, { color: colors.mutedForeground }]}>Remind your child to complete these</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.warning} />
        </Pressable>
      )}

      {/* Quick Nav */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick View</Text>
        <View style={styles.quickGrid}>
          {[
            { icon: "bar-chart-outline", label: "Progress", color: colors.primary, route: "/parent/progress" },
            { icon: "book-outline", label: "Homework", color: colors.sky, route: "/parent/homework" },
            { icon: "calendar-outline", label: "Timetable", color: colors.green, route: "/parent/timetable" },
            { icon: "trophy-outline", label: "Leaderboard", color: colors.orange, route: "/parent/progress" },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={() => router.push(item.route as any)}
              style={({ pressed }) => [
                styles.quickBtn,
                { backgroundColor: item.color + "18" },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name={item.icon as any} size={26} color={item.color} />
              <Text style={[styles.quickLabel, { color: item.color }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row", alignItems: "center",
    marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, gap: 10,
  },
  heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  heroChild: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  heroClass: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  childAvatarCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center", justifyContent: "center",
  },
  childAvatarText: { fontSize: 28 },
  logoutBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, padding: 8 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingHorizontal: 16, marginBottom: 20 },
  statCard: { width: "47%", borderRadius: 14, padding: 14, alignItems: "center", gap: 4 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 10 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progressCard: { borderRadius: 14, padding: 16, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  progressTop: { flexDirection: "row", alignItems: "baseline", gap: 6, marginBottom: 10 },
  progressPct: { fontSize: 36, fontFamily: "Inter_700Bold" },
  progressLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  progressBar: { height: 10, borderRadius: 5, overflow: "hidden", marginBottom: 8 },
  progressFill: { height: 10, borderRadius: 5 },
  progressSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  classCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, padding: 12, marginBottom: 8,
    shadowColor: "#000", shadowOpacity: 0.03, shadowRadius: 4, elevation: 1,
  },
  classDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  classSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  classMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  alertBanner: {
    flexDirection: "row", alignItems: "center",
    marginHorizontal: 16, borderRadius: 14, borderWidth: 1.5,
    padding: 14, marginBottom: 20,
  },
  alertTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  alertSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
});
