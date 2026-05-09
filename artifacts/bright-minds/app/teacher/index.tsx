import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SUBJECT_COLORS, Student } from "@/data/seedData";

export default function TeacherDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { homework, quizzes, leaderboard, students, getTodayTimetable } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [selectedHw, setSelectedHw] = useState<typeof homework[0] | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const todayClasses = getTodayTimetable().slice(0, 4);
  const totalSubmissions = homework.reduce((acc, hw) => acc + hw.submissions.length, 0);
  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const hwWithSubs = homework.filter((hw) => hw.submissions.length > 0);

  const STAT_ACTIONS = [
    { label: "Total Students", value: students.length, icon: "people", color: colors.primary, route: "/teacher/students" },
    { label: "Submissions", value: totalSubmissions, icon: "cloud-upload", color: colors.sky, route: "/teacher/homework" },
    { label: "Quizzes", value: quizzes.length, icon: "school", color: colors.purple, route: "/teacher/quizzes" },
    { label: "Homework", value: homework.length, icon: "book", color: colors.orange, route: "/teacher/homework" },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.green }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.teacherName}>{teacher?.name ?? "Teacher"}</Text>
          <Text style={styles.teacherClass}>{teacher?.subject} · Class 4S</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.teacherAvatar}>{teacher?.avatar ?? "👩‍🏫"}</Text>
          <Pressable onPress={async () => { await logout(); router.replace("/login"); }} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.8)" />
          </Pressable>
        </View>
      </View>

      {/* Clickable Stats */}
      <View style={styles.statsRow}>
        {STAT_ACTIONS.map((stat) => (
          <Pressable key={stat.label} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(stat.route as any); }}
            style={({ pressed }) => [styles.statCard, { backgroundColor: stat.color + "18" }, pressed && { opacity: 0.7 }]}>
            <Ionicons name={stat.icon as any} size={22} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Today's Schedule */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Schedule</Text>
          <Pressable onPress={() => router.push("/teacher/timetable" as any)}>
            <Text style={[styles.seeAll, { color: colors.green }]}>Edit</Text>
          </Pressable>
        </View>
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
            { icon: "people-outline", label: "View Students", color: colors.green, route: "/teacher/students" },
            { icon: "time-outline", label: "Timetable", color: colors.orange, route: "/teacher/timetable" },
          ].map((action) => (
            <Pressable key={action.label}
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(action.route as any); }}
              style={({ pressed }) => [styles.actionBtn, { backgroundColor: action.color + "18" }, pressed && { opacity: 0.7 }]}>
              <Ionicons name={action.icon as any} size={26} color={action.color} />
              <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recent Submissions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Submissions</Text>
          <Pressable onPress={() => router.push("/teacher/homework" as any)}>
            <Text style={[styles.seeAll, { color: colors.green }]}>See all</Text>
          </Pressable>
        </View>
        {hwWithSubs.slice(0, 3).map((hw) => (
          <Pressable key={hw.id} onPress={() => setSelectedHw(hw)}
            style={({ pressed }) => [styles.submissionCard, { backgroundColor: colors.card }, pressed && { opacity: 0.8 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.submissionTitle, { color: colors.foreground }]}>{hw.title}</Text>
              <Text style={[styles.submissionMeta, { color: colors.mutedForeground }]}>
                {hw.submissions.length} submission{hw.submissions.length !== 1 ? "s" : ""}
              </Text>
            </View>
            <View style={[styles.reviewBadge, { backgroundColor: colors.success + "22" }]}>
              <Ionicons name="eye-outline" size={14} color={colors.success} />
              <Text style={[styles.reviewText, { color: colors.success }]}>Review</Text>
            </View>
          </Pressable>
        ))}
        {hwWithSubs.length === 0 && <Text style={[styles.noSubmissions, { color: colors.mutedForeground }]}>No submissions yet</Text>}
      </View>

      {/* Top Students */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Students</Text>
          <Pressable onPress={() => router.push("/teacher/students" as any)}>
            <Text style={[styles.seeAll, { color: colors.green }]}>All students</Text>
          </Pressable>
        </View>
        {leaderboard.slice(0, 3).map((student, i) => (
          <Pressable key={student.id} onPress={() => setSelectedStudent(student)}
            style={({ pressed }) => [styles.studentRow, { backgroundColor: colors.card }, pressed && { opacity: 0.8 }]}>
            <Text style={styles.studentRank}>{["🥇", "🥈", "🥉"][i]}</Text>
            <Text style={styles.studentAvatar}>{student.avatar}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.studentName, { color: colors.foreground }]}>{student.name}</Text>
              <Text style={[styles.studentPts, { color: colors.mutedForeground }]}>⭐ {student.points} pts · {student.badges.length} badge{student.badges.length !== 1 ? "s" : ""}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
          </Pressable>
        ))}
      </View>

      {/* Submissions Modal */}
      <Modal visible={!!selectedHw} animationType="slide" transparent onRequestClose={() => setSelectedHw(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Submissions</Text>
              <Pressable onPress={() => setSelectedHw(null)}>
                <Ionicons name="close" size={22} color={colors.foreground} />
              </Pressable>
            </View>
            <Text style={[styles.modalSub, { color: colors.mutedForeground }]}>{selectedHw?.title}</Text>
            {(selectedHw?.submissions.length ?? 0) === 0 ? (
              <Text style={[styles.noSubmissions, { color: colors.mutedForeground }]}>No submissions yet.</Text>
            ) : (
              selectedHw?.submissions.map((sub) => (
                <View key={sub.studentId} style={[styles.subRow, { backgroundColor: colors.muted }]}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.subName, { color: colors.foreground }]}>{sub.studentName}</Text>
                    {sub.note ? <Text style={[styles.subNote, { color: colors.mutedForeground }]}>{sub.note}</Text> : null}
                    <Text style={[styles.subTime, { color: colors.mutedForeground }]}>{new Date(sub.submittedAt).toLocaleDateString()}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </Modal>

      {/* Student Detail Modal */}
      <Modal visible={!!selectedStudent} animationType="slide" transparent onRequestClose={() => setSelectedStudent(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Student Details</Text>
              <Pressable onPress={() => setSelectedStudent(null)}>
                <Ionicons name="close" size={22} color={colors.foreground} />
              </Pressable>
            </View>
            {selectedStudent && (
              <>
                <View style={styles.studentDetailHeader}>
                  <Text style={{ fontSize: 48 }}>{selectedStudent.avatar}</Text>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={[styles.studentName, { color: colors.foreground, fontSize: 18 }]}>{selectedStudent.name}</Text>
                    <Text style={[styles.studentPts, { color: colors.mutedForeground }]}>Class {selectedStudent.class} · {selectedStudent.isIslamic ? "Islamic" : "General"}</Text>
                    <Text style={[styles.studentPts, { color: colors.accent }]}>⭐ {selectedStudent.points} points · Rank #{selectedStudent.rank}</Text>
                  </View>
                </View>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>BADGES</Text>
                {selectedStudent.badges.length === 0 ? (
                  <Text style={[styles.noSubmissions, { color: colors.mutedForeground }]}>No badges yet</Text>
                ) : (
                  <View style={styles.badgeRow}>
                    {selectedStudent.badges.map((b) => (
                      <View key={b} style={[styles.badgeChip, { backgroundColor: colors.accent + "22" }]}>
                        <Text style={[styles.badgeText, { color: colors.accent }]}>🏅 {b}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <Text style={[styles.label, { color: colors.mutedForeground }]}>HOMEWORK SUBMITTED</Text>
                <Text style={[styles.studentPts, { color: colors.foreground }]}>
                  {homework.filter((hw) => hw.submissions.some((s) => s.studentId === selectedStudent.id)).length} of {homework.length} assignments
                </Text>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16 },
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
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  classCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  classColor: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  classSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  classMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  actionLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  submissionCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8 },
  submissionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  submissionMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  reviewBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  reviewText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  noSubmissions: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
  studentRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 10, marginBottom: 8 },
  studentRank: { fontSize: 20, width: 32 },
  studentAvatar: { fontSize: 28, marginHorizontal: 8 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentPts: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: "80%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  modalSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 14 },
  subRow: { flexDirection: "row", alignItems: "flex-start", borderRadius: 12, padding: 12, marginBottom: 8 },
  subName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  subTime: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  studentDetailHeader: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 0.5, marginTop: 12, marginBottom: 8 },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  badgeChip: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
});
