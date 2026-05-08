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
import { SUBJECT_COLORS } from "@/data/seedData";

export default function TeacherDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { homework, quizzes, leaderboard, getTodayTimetable } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const todayClasses = getTodayTimetable().slice(0, 4);
  const totalSubmissions = homework.reduce((acc, hw) => acc + hw.submissions.length, 0);
  const pendingReview = homework.filter((hw) => hw.submissions.length > 0).length;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.green }]}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.teacherName}>{teacher?.name ?? "Teacher"}</Text>
          <Text style={styles.teacherClass}>{teacher?.subject} · Class {teacher?.class}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.teacherAvatar}>{teacher?.avatar ?? "👩‍🏫"}</Text>
          <Pressable
            onPress={() => { logout(); router.replace("/login"); }}
            style={styles.logoutBtn}
          >
            <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.8)" />
          </Pressable>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { label: "Total Students", value: leaderboard.length, icon: "people", color: colors.primary },
          { label: "Submissions", value: totalSubmissions, icon: "cloud-upload", color: colors.sky },
          { label: "Quizzes", value: quizzes.length, icon: "school", color: colors.purple },
          { label: "Homework", value: homework.length, icon: "book", color: colors.orange },
        ].map((stat) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: stat.color + "18" }]}>
            <Ionicons name={stat.icon as any} size={22} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Today's Schedule */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Schedule</Text>
        {todayClasses.map((entry) => (
          <View key={entry.id} style={[styles.classCard, { backgroundColor: colors.card }]}>
            <View style={[styles.classColor, { backgroundColor: SUBJECT_COLORS[entry.subject] ?? colors.primary }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.classSubject, { color: colors.foreground }]}>{entry.subject}</Text>
              <Text style={[styles.classMeta, { color: colors.mutedForeground }]}>{entry.time} · {entry.room}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: "add-circle-outline", label: "New Homework", color: colors.sky, route: "/teacher/homework" },
            { icon: "create-outline", label: "New Quiz", color: colors.purple, route: "/teacher/quizzes" },
            { icon: "calendar-outline", label: "Weekly Planner", color: colors.orange, route: "/teacher/planner" },
            { icon: "people-outline", label: "View Students", color: colors.green, route: "/teacher/index" },
          ].map((action) => (
            <Pressable
              key={action.label}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(action.route as any); }}
              style={({ pressed }) => [
                styles.actionBtn,
                { backgroundColor: action.color + "18" },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons name={action.icon as any} size={26} color={action.color} />
              <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recent Submissions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Submissions</Text>
        {homework
          .filter((hw) => hw.submissions.length > 0)
          .slice(0, 3)
          .map((hw) => (
            <View key={hw.id} style={[styles.submissionCard, { backgroundColor: colors.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.submissionTitle, { color: colors.foreground }]}>{hw.title}</Text>
                <Text style={[styles.submissionMeta, { color: colors.mutedForeground }]}>
                  {hw.submissions.length} submission{hw.submissions.length !== 1 ? "s" : ""}
                </Text>
              </View>
              <View style={[styles.reviewBadge, { backgroundColor: colors.success + "22" }]}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={[styles.reviewText, { color: colors.success }]}>Review</Text>
              </View>
            </View>
          ))}
        {pendingReview === 0 && (
          <Text style={[styles.noSubmissions, { color: colors.mutedForeground }]}>No submissions yet</Text>
        )}
      </View>

      {/* Top Students */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Students</Text>
        {[...leaderboard].sort((a, b) => b.points - a.points).slice(0, 3).map((student, i) => (
          <View key={student.id} style={[styles.studentRow, { backgroundColor: colors.card }]}>
            <Text style={styles.studentRank}>{["🥇", "🥈", "🥉"][i]}</Text>
            <Text style={styles.studentAvatar}>{student.avatar}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.studentName, { color: colors.foreground }]}>{student.name}</Text>
              <Text style={[styles.studentPts, { color: colors.mutedForeground }]}>⭐ {student.points} points</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
    marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16,
  },
  greeting: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular" },
  teacherName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  teacherClass: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  headerRight: { alignItems: "center", gap: 8 },
  teacherAvatar: { fontSize: 36 },
  logoutBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, padding: 8 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { width: "47%", borderRadius: 14, padding: 14, alignItems: "center", gap: 6 },
  statValue: { fontSize: 24, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 10 },
  classCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, padding: 12, marginBottom: 8,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  classColor: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  classSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  classMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  actionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  submissionCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, padding: 12, marginBottom: 8,
  },
  submissionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  submissionMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  reviewBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  reviewText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  noSubmissions: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
  studentRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 10, marginBottom: 8 },
  studentRank: { fontSize: 20, width: 32 },
  studentAvatar: { fontSize: 28, marginHorizontal: 8 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentPts: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
