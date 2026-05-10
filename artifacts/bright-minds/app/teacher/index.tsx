import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SUBJECT_COLORS, Student } from "@/data/seedData";

export default function TeacherDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, changePassword } = useAuth();
  const { homework, quizzes, leaderboard, students, getTodayTimetable } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [selectedHw, setSelectedHw] = useState<typeof homework[0] | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const todayClasses = getTodayTimetable().slice(0, 4);
  const totalSubmissions = homework.reduce((acc, hw) => acc + hw.submissions.length, 0);
  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);
  const hwWithSubs = homework.filter((hw) => hw.submissions.length > 0);
  const topStudents = leaderboard.slice(0, 5);

  const handleLogout = async () => {
    setShowProfile(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace("/login");
  };

  const handleChangePw = async () => {
    if (!newPw || !currentPw) return;
    if (newPw !== confirmPw) { Alert.alert("Error", "New passwords don't match."); return; }
    setPwLoading(true);
    const res = await changePassword(currentPw, newPw);
    setPwLoading(false);
    if (res.success) {
      Alert.alert("✅ Success", res.message);
      setShowChangePw(false);
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } else {
      Alert.alert("Error", res.message);
    }
  };

  return (
    <>
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: "#22C55E" }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroGreet}>Welcome back! 👋</Text>
            <Text style={styles.heroName}>{teacher?.name ?? "Teacher"}</Text>
            <Text style={styles.heroMeta}>{teacher?.subject} • Class {teacher?.class}</Text>
          </View>
          <Pressable onPress={() => { setShowProfile(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.avatarCircle}>
            <Text style={styles.avatarTxt}>{teacher?.avatar ?? "👨‍🏫"}</Text>
            <View style={styles.editBadge}><Ionicons name="settings-outline" size={9} color="#fff" /></View>
          </Pressable>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: "Students", value: students.length, color: "#6366F1", icon: "people-outline", route: "/teacher/students" },
            { label: "Homework", value: homework.length, color: "#F59E0B", icon: "book-outline", route: "/teacher/homework" },
            { label: "Quizzes", value: quizzes.length, color: "#A855F7", icon: "school-outline", route: "/teacher/quizzes" },
            { label: "Submitted", value: totalSubmissions, color: "#22C55E", icon: "checkmark-circle-outline", route: "/teacher/homework" },
          ].map((stat) => (
            <Pressable key={stat.label} onPress={() => router.push(stat.route as any)}
              style={[styles.statCard, { backgroundColor: stat.color + "15" }]}>
              <Ionicons name={stat.icon as any} size={20} color={stat.color} />
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: stat.color }]}>{stat.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Today's Timetable */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Classes</Text>
            <Pressable onPress={() => router.push("/teacher/timetable" as any)}>
              <Text style={[styles.seeAll, { color: "#22C55E" }]}>Manage</Text>
            </Pressable>
          </View>
          {todayClasses.length === 0 ? (
            <Text style={[styles.empty, { color: colors.mutedForeground }]}>No classes scheduled today</Text>
          ) : todayClasses.map((entry) => (
            <View key={entry.id} style={[styles.ttCard, { backgroundColor: colors.card }]}>
              <View style={[styles.ttDot, { backgroundColor: SUBJECT_COLORS[entry.subject] ?? "#6366F1" }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.ttSubject, { color: colors.foreground }]}>{entry.subject}</Text>
                <Text style={[styles.ttMeta, { color: colors.mutedForeground }]}>{entry.time} · Room {entry.room}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Submissions */}
        {hwWithSubs.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Submissions</Text>
              <Pressable onPress={() => router.push("/teacher/homework" as any)}>
                <Text style={[styles.seeAll, { color: "#22C55E" }]}>All</Text>
              </Pressable>
            </View>
            {hwWithSubs.slice(0, 3).map((hw) => (
              <Pressable key={hw.id} onPress={() => setSelectedHw(hw)}
                style={[styles.hwCard, { backgroundColor: colors.card }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.hwTitle, { color: colors.foreground }]}>{hw.title}</Text>
                  <Text style={[styles.hwMeta, { color: colors.mutedForeground }]}>{hw.submissions.length} submission{hw.submissions.length !== 1 ? "s" : ""} · {hw.subject}</Text>
                </View>
                <View style={[styles.reviewBtn, { backgroundColor: "#22C55E" }]}>
                  <Text style={styles.reviewBtnTxt}>Review</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Top Students */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Top Students 🏆</Text>
            <Pressable onPress={() => router.push("/teacher/students" as any)}>
              <Text style={[styles.seeAll, { color: "#22C55E" }]}>All</Text>
            </Pressable>
          </View>
          {topStudents.map((st, i) => (
            <Pressable key={st.id} onPress={() => setSelectedStudent(st)}
              style={[styles.studentRow, { backgroundColor: colors.card }]}>
              <Text style={styles.rankMedal}>{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</Text>
              <Text style={styles.studentAvatar}>{st.avatar}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.studentName, { color: colors.foreground }]}>{st.name}</Text>
                <Text style={[styles.studentMeta, { color: colors.mutedForeground }]}>{st.badges.length} badges</Text>
              </View>
              <Text style={[styles.studentPoints, { color: "#22C55E" }]}>⭐ {st.points}</Text>
            </Pressable>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {[
              { icon: "person-add-outline", label: "Add Student", color: "#6366F1", route: "/teacher/students" },
              { icon: "add-circle-outline", label: "New Homework", color: "#F59E0B", route: "/teacher/homework" },
              { icon: "create-outline", label: "New Quiz", color: "#A855F7", route: "/teacher/quizzes" },
              { icon: "calendar-outline", label: "Timetable", color: "#0EA5E9", route: "/teacher/timetable" },
            ].map((a) => (
              <Pressable key={a.label} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(a.route as any); }}
                style={[styles.quickBtn, { backgroundColor: a.color + "18" }]}>
                <Ionicons name={a.icon as any} size={24} color={a.color} />
                <Text style={[styles.quickLabel, { color: a.color }]}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Submission Review Modal */}
      {selectedHw && (
        <Modal visible animationType="slide" transparent onRequestClose={() => setSelectedHw(null)}>
          <Pressable style={styles.overlay} onPress={() => setSelectedHw(null)}>
            <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <Text style={[styles.sheetTitle, { color: colors.foreground }]}>📋 {selectedHw.title}</Text>
              <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>{selectedHw.subject} · {selectedHw.submissions.length} submissions</Text>
              <ScrollView style={{ marginTop: 14, maxHeight: 320 }}>
                {selectedHw.submissions.map((sub, i) => (
                  <View key={i} style={[styles.subRow, { borderBottomColor: colors.border }]}>
                    <View style={styles.subAvatar}><Ionicons name="person-outline" size={16} color="#6366F1" /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.subName, { color: colors.foreground }]}>{sub.studentName}</Text>
                      {sub.note ? <Text style={[styles.subNote, { color: colors.mutedForeground }]}>"{sub.note}"</Text> : null}
                    </View>
                    <Ionicons name="checkmark-circle" size={18} color="#22C55E" />
                  </View>
                ))}
              </ScrollView>
              <Pressable onPress={() => setSelectedHw(null)} style={[styles.closeBottomBtn, { backgroundColor: colors.muted }]}>
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* Student Detail Modal */}
      {selectedStudent && (
        <Modal visible animationType="slide" transparent onRequestClose={() => setSelectedStudent(null)}>
          <Pressable style={styles.overlay} onPress={() => setSelectedStudent(null)}>
            <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
              <View style={[styles.handle, { backgroundColor: colors.border }]} />
              <View style={styles.studentDetail}>
                <Text style={{ fontSize: 52 }}>{selectedStudent.avatar}</Text>
                <View>
                  <Text style={[styles.sheetTitle, { color: colors.foreground }]}>{selectedStudent.name}</Text>
                  <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>Grade {selectedStudent.grade} · Class {selectedStudent.class}</Text>
                  <Text style={{ color: "#22C55E", fontFamily: "Inter_700Bold", fontSize: 18, marginTop: 4 }}>⭐ {selectedStudent.points} pts</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
                {[{ label: "Rank", val: `#${selectedStudent.rank}`, color: "#A855F7" },
                  { label: "Badges", val: selectedStudent.badges.length, color: "#F59E0B" },
                  { label: "Type", val: selectedStudent.isIslamic ? "Islamic" : "General", color: "#6366F1" }].map((s) => (
                  <View key={s.label} style={[styles.detailStat, { backgroundColor: s.color + "18" }]}>
                    <Text style={[styles.detailStatVal, { color: s.color }]}>{s.val}</Text>
                    <Text style={[styles.detailStatLabel, { color: s.color }]}>{s.label}</Text>
                  </View>
                ))}
              </View>
              {selectedStudent.badges.length > 0 && (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
                  {selectedStudent.badges.map((b) => (
                    <View key={b} style={[styles.badgePill, { backgroundColor: "#FEF3C7" }]}>
                      <Text style={{ fontSize: 12, color: "#92400E", fontFamily: "Inter_500Medium" }}>🏅 {b}</Text>
                    </View>
                  ))}
                </View>
              )}
              <Pressable onPress={() => setSelectedStudent(null)} style={[styles.closeBottomBtn, { backgroundColor: colors.muted, marginTop: 20 }]}>
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}

      {/* Profile / Settings Modal */}
      <Modal visible={showProfile} animationType="slide" transparent onRequestClose={() => setShowProfile(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowProfile(false)}>
          <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={[styles.profileHero, { backgroundColor: "#F0FDF4" }]}>
              <Text style={{ fontSize: 46 }}>{teacher?.avatar ?? "👨‍🏫"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sheetTitle, { color: colors.foreground }]}>{teacher?.name}</Text>
                <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>{teacher?.subject} Teacher</Text>
                <Text style={{ color: "#22C55E", fontFamily: "Inter_600SemiBold", fontSize: 12, marginTop: 3 }}>Class {teacher?.class}</Text>
              </View>
            </View>
            <Pressable onPress={() => { setShowProfile(false); setTimeout(() => setShowChangePw(true), 300); }}
              style={[styles.settingsRow, { borderTopColor: colors.border }]}>
              <View style={[styles.settingsIcon, { backgroundColor: colors.muted }]}><Ionicons name="lock-closed-outline" size={18} color={colors.foreground} /></View>
              <Text style={[styles.settingsLabel, { color: colors.foreground }]}>Change Password</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
            </Pressable>
            <Pressable onPress={handleLogout} style={[styles.logoutRow, { backgroundColor: "#FEF2F2", borderRadius: 14, marginTop: 12 }]}>
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontFamily: "Inter_600SemiBold", fontSize: 15 }}>Sign Out</Text>
            </Pressable>
            <Pressable onPress={() => setShowProfile(false)} style={[styles.closeBottomBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={showChangePw} animationType="slide" transparent onRequestClose={() => setShowChangePw(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowChangePw(false)}>
          <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>🔒 Change Password</Text>
            <View style={{ marginTop: 16, gap: 14 }}>
              {[
                { label: "Current Password", val: currentPw, set: setCurrentPw },
                { label: "New Password", val: newPw, set: setNewPw },
                { label: "Confirm New Password", val: confirmPw, set: setConfirmPw },
              ].map((f) => (
                <View key={f.label}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{f.label.toUpperCase()}</Text>
                  <TextInput secureTextEntry style={[styles.pwInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                    placeholder={f.label} placeholderTextColor={colors.mutedForeground} value={f.val} onChangeText={f.set} />
                </View>
              ))}
            </View>
            <Pressable onPress={handleChangePw} style={[styles.saveBtn, { backgroundColor: "#22C55E", opacity: pwLoading ? 0.7 : 1, marginTop: 20 }]}>
              <Text style={styles.saveBtnTxt}>{pwLoading ? "Saving..." : "Save New Password"}</Text>
            </Pressable>
            <Pressable onPress={() => setShowChangePw(false)} style={[styles.closeBottomBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, gap: 10 },
  heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_500Medium" },
  heroName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  heroMeta: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  avatarTxt: { fontSize: 28 },
  editBadge: { position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", paddingHorizontal: 16, gap: 10, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 14, padding: 12, alignItems: "center", gap: 4 },
  statValue: { fontSize: 20, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  empty: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
  ttCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  ttDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  ttSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  ttMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  hwCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, gap: 10 },
  hwTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  hwMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  reviewBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  reviewBtnTxt: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  studentRow: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 8, gap: 10 },
  rankMedal: { fontSize: 18, width: 32, textAlign: "center" },
  studentAvatar: { fontSize: 26 },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  studentPoints: { fontSize: 14, fontFamily: "Inter_700Bold" },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  // Modals
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  bottomSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, maxHeight: "85%" },
  sheetTitle: { fontSize: 19, fontFamily: "Inter_700Bold" },
  sheetSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 },
  subRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1 },
  subAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center" },
  subName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2, fontStyle: "italic" },
  closeBottomBtn: { paddingVertical: 14, alignItems: "center", borderRadius: 14 },
  studentDetail: { flexDirection: "row", alignItems: "center", gap: 16 },
  detailStat: { flex: 1, borderRadius: 12, padding: 12, alignItems: "center" },
  detailStatVal: { fontSize: 17, fontFamily: "Inter_700Bold" },
  detailStatLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  badgePill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 },
  profileHero: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, marginBottom: 4 },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderTopWidth: 1 },
  settingsIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  settingsLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  logoutRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 6, letterSpacing: 0.5 },
  pwInput: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, fontFamily: "Inter_400Regular", borderWidth: 1 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  saveBtnTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
