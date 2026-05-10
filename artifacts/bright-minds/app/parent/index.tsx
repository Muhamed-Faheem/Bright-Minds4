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
import { SEED_STUDENTS, SUBJECT_COLORS } from "@/data/seedData";

export default function ParentDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, changePassword } = useAuth();
  const { homework, quizzes, getTodayTimetable, completedLessons, leaderboard } = useData();

  const parent = user?.role === "parent" ? user : null;
  const childFromDynamic = leaderboard.find((s) => s.id === parent?.childId);
  const child = childFromDynamic ?? SEED_STUDENTS.find((s) => s.id === parent?.childId);
  const todayClasses = getTodayTimetable().slice(0, 4);
  const childHomework = homework.filter((hw) => hw.class === (child?.class ?? "4S"));
  const submittedHW = childHomework.filter((hw) => hw.submissions.some((s) => s.studentId === parent?.childId));
  const pendingHW = childHomework.length - submittedHW.length;
  const completionPct = childHomework.length > 0 ? Math.round((submittedHW.length / childHomework.length) * 100) : 0;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const [showProfile, setShowProfile] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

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
        <View style={[styles.hero, { backgroundColor: "#0EA5E9" }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroGreet}>Parent Dashboard 👨‍👩‍👦</Text>
            <Text style={styles.heroName}>{parent?.name ?? "Parent"}</Text>
            <Text style={styles.heroSub}>Monitoring {parent?.childName ?? "your child"}'s progress</Text>
          </View>
          <Pressable onPress={() => { setShowProfile(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            style={[styles.avatarCircle]}>
            <Text style={{ fontSize: 26 }}>{parent?.avatar ?? "👤"}</Text>
            <View style={styles.editBadge}><Ionicons name="settings-outline" size={9} color="#fff" /></View>
          </Pressable>
        </View>

        {/* Child Card */}
        {child && (
          <View style={[styles.childCard, { backgroundColor: colors.card, borderColor: "#0EA5E9" }]}>
            <Text style={{ fontSize: 56 }}>{child.avatar}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.childName, { color: colors.foreground }]}>{child.name}</Text>
              <Text style={[styles.childMeta, { color: colors.mutedForeground }]}>Grade {child.grade} · Class {child.class}</Text>
              {child.isIslamic && <View style={styles.islamicBadge}><Text style={styles.islamicBadgeTxt}>🌙 Islamic</Text></View>}
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={[styles.rankBig, { color: "#0EA5E9" }]}>#{child.rank ?? "–"}</Text>
              <Text style={[styles.rankLabel, { color: colors.mutedForeground }]}>Class Rank</Text>
            </View>
          </View>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: "⭐ Total Points", value: child?.points ?? 0, color: "#F59E0B", sub: "Earned through work" },
            { label: "📚 Homework Done", value: `${submittedHW.length}/${childHomework.length}`, color: "#22C55E", sub: `${completionPct}% completion` },
            { label: "🧠 AI Lessons", value: completedLessons.length, color: "#6366F1", sub: "of 20 lessons done" },
            { label: "📝 Pending HW", value: pendingHW, color: pendingHW > 0 ? "#EF4444" : "#22C55E", sub: pendingHW > 0 ? "needs attention" : "all caught up!" },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: s.color + "12", borderColor: s.color + "30" }]}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: colors.foreground }]}>{s.label}</Text>
              <Text style={[styles.statSub, { color: colors.mutedForeground }]}>{s.sub}</Text>
            </View>
          ))}
        </View>

        {/* Homework Completion Bar */}
        <View style={[styles.section, { backgroundColor: colors.card, borderRadius: 16, marginHorizontal: 16, padding: 16, marginBottom: 16 }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>📚 Homework Completion</Text>
            <Text style={{ color: "#22C55E", fontFamily: "Inter_700Bold", fontSize: 16 }}>{completionPct}%</Text>
          </View>
          <View style={[styles.progBg, { backgroundColor: colors.muted }]}>
            <View style={[styles.progFill, { width: `${completionPct}%` as any, backgroundColor: completionPct >= 80 ? "#22C55E" : completionPct >= 50 ? "#F59E0B" : "#EF4444" }]} />
          </View>
          <Text style={[styles.progLabel, { color: colors.mutedForeground }]}>
            {completionPct >= 80 ? "🌟 Excellent work — keep it up!" : completionPct >= 50 ? "💪 Good effort — a few more to go!" : "📣 Some homework needs attention"}
          </Text>
        </View>

        {/* Recent Homework */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Homework</Text>
            <Pressable onPress={() => router.push("/parent/homework" as any)}>
              <Text style={[styles.seeAll, { color: "#0EA5E9" }]}>View All</Text>
            </Pressable>
          </View>
          {childHomework.slice(0, 4).map((hw) => {
            const submitted = hw.submissions.some((s) => s.studentId === parent?.childId);
            return (
              <View key={hw.id} style={[styles.hwCard, { backgroundColor: colors.card, borderLeftColor: submitted ? "#22C55E" : "#EF4444" }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.hwTitle, { color: colors.foreground }]}>{hw.title}</Text>
                  <Text style={[styles.hwMeta, { color: colors.mutedForeground }]}>{hw.subject} · Due: {hw.dueDate}</Text>
                </View>
                <View style={[styles.hwStatus, { backgroundColor: submitted ? "#F0FDF4" : "#FEF2F2" }]}>
                  <Ionicons name={submitted ? "checkmark-circle" : "time-outline"} size={14} color={submitted ? "#22C55E" : "#EF4444"} />
                  <Text style={{ color: submitted ? "#22C55E" : "#EF4444", fontSize: 11, fontFamily: "Inter_600SemiBold" }}>{submitted ? "Done" : "Pending"}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Today's Timetable */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Schedule</Text>
            <Pressable onPress={() => router.push("/parent/timetable" as any)}>
              <Text style={[styles.seeAll, { color: "#0EA5E9" }]}>Full Week</Text>
            </Pressable>
          </View>
          {todayClasses.length === 0
            ? <Text style={[styles.empty, { color: colors.mutedForeground }]}>No classes scheduled today</Text>
            : todayClasses.map((entry) => (
              <View key={entry.id} style={[styles.ttCard, { backgroundColor: colors.card }]}>
                <View style={[styles.ttDot, { backgroundColor: SUBJECT_COLORS[entry.subject] ?? "#6366F1" }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.ttSubject, { color: colors.foreground }]}>{entry.subject}</Text>
                  <Text style={[styles.ttMeta, { color: colors.mutedForeground }]}>{entry.time} · {entry.teacher}</Text>
                </View>
                <Text style={[styles.ttRoom, { color: colors.mutedForeground }]}>{entry.room}</Text>
              </View>
            ))}
        </View>

        {/* Child's Badges */}
        {child && child.badges.length > 0 && (
          <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Achievements 🏅</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 8 }}>
              {child.badges.map((b) => (
                <View key={b} style={[styles.badgePill, { backgroundColor: "#FEF3C7", borderColor: "#F59E0B" }]}>
                  <Text style={{ fontSize: 12, color: "#92400E", fontFamily: "Inter_600SemiBold" }}>🏅 {b}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Quick Nav */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick View</Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
            {[
              { icon: "bar-chart-outline", label: "Progress", color: "#6366F1", route: "/parent/progress" },
              { icon: "book-outline", label: "Homework", color: "#F59E0B", route: "/parent/homework" },
              { icon: "calendar-outline", label: "Timetable", color: "#0EA5E9", route: "/parent/timetable" },
            ].map((a) => (
              <Pressable key={a.label} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(a.route as any); }}
                style={[styles.quickBtn, { backgroundColor: a.color + "18", flex: 1 }]}>
                <Ionicons name={a.icon as any} size={22} color={a.color} />
                <Text style={[styles.quickLabel, { color: a.color }]}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Profile / Settings Modal */}
      <Modal visible={showProfile} animationType="slide" transparent onRequestClose={() => setShowProfile(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowProfile(false)}>
          <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={[styles.profileHero, { backgroundColor: "#F0F9FF" }]}>
              <Text style={{ fontSize: 46 }}>{parent?.avatar ?? "👤"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sheetTitle, { color: colors.foreground }]}>{parent?.name}</Text>
                <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>Parent of {parent?.childName}</Text>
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
            <Pressable onPress={handleChangePw} style={[styles.saveBtn, { backgroundColor: "#0EA5E9", opacity: pwLoading ? 0.7 : 1, marginTop: 20 }]}>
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
  heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_500Medium" },
  heroName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  heroSub: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  editBadge: { position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  childCard: { marginHorizontal: 16, borderRadius: 20, borderWidth: 2, padding: 20, flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
  childName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  childMeta: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },
  islamicBadge: { backgroundColor: "#E0F2FE", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start", marginTop: 6 },
  islamicBadgeTxt: { color: "#0369A1", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  rankBig: { fontSize: 28, fontFamily: "Inter_700Bold" },
  rankLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  statCard: { width: "47%", borderRadius: 16, padding: 14, borderWidth: 1 },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  statLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  statSub: { fontSize: 11, fontFamily: "Inter_400Regular" },
  section: {},
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  progBg: { height: 10, borderRadius: 5, marginBottom: 8 },
  progFill: { height: 10, borderRadius: 5 },
  progLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  hwCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 8, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  hwTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  hwMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  hwStatus: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
  ttCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  ttDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  ttSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  ttMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  ttRoom: { fontSize: 12, fontFamily: "Inter_500Medium" },
  badgePill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1 },
  empty: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
  quickBtn: { borderRadius: 16, padding: 14, alignItems: "center", gap: 6 },
  quickLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  // Modals
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  bottomSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, maxHeight: "85%" },
  sheetTitle: { fontSize: 19, fontFamily: "Inter_700Bold" },
  sheetSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },
  profileHero: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, marginBottom: 4 },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderTopWidth: 1 },
  settingsIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  settingsLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  logoutRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  closeBottomBtn: { paddingVertical: 14, alignItems: "center", borderRadius: 14 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 6, letterSpacing: 0.5 },
  pwInput: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, fontFamily: "Inter_400Regular", borderWidth: 1 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  saveBtnTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
