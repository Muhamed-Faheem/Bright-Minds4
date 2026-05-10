import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { SUBJECT_COLORS, AVATAR_OPTIONS } from "@/data/seedData";

function StatBadge({ value, label, color }: { value: string | number; label: string; color: string }) {
  return (
    <View style={[sbs.container, { backgroundColor: color + "18" }]}>
      <Text style={[sbs.value, { color }]}>{value}</Text>
      <Text style={[sbs.label, { color }]}>{label}</Text>
    </View>
  );
}
const sbs = StyleSheet.create({
  container: { flex: 1, borderRadius: 14, alignItems: "center", paddingVertical: 14 },
  value: { fontSize: 22, fontFamily: "Inter_700Bold" },
  label: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2, opacity: 0.85 },
});

export default function StudentDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateAvatar, changePassword } = useAuth();
  const { homework, aiCards, getTodayTimetable, completedLessons } = useData();

  const student = user?.role === "student" ? user : null;
  const todaySchedule = useMemo(() => getTodayTimetable().slice(0, 3), [getTodayTimetable]);
  const pendingHW = homework.filter((hw) => !hw.submissions.some((s) => s.studentId === student?.id)).length;
  const todayCard = aiCards[new Date().getDay() % aiCards.length];

  const [showProfile, setShowProfile] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShowProfile(false);
    await logout();
    router.replace("/login");
  };

  const handleAvatarSelect = (a: string) => {
    updateAvatar(a);
    setShowAvatarPicker(false);
    setShowProfile(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
        {/* Hero Header */}
        <View style={[styles.hero, { backgroundColor: colors.primary }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroGreet}>Good Day! 🌟</Text>
            <Text style={styles.heroName}>{student?.name ?? "Student"}</Text>
            <Text style={styles.heroClass}>Grade {student?.grade ?? 4} • Class {student?.class ?? "4S"}</Text>
          </View>
          <Pressable onPress={() => { setShowProfile(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{student?.avatar ?? "🧑"}</Text>
            <View style={styles.editAvatarBadge}><Ionicons name="pencil" size={8} color="#fff" /></View>
          </Pressable>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatBadge value={`⭐ ${student?.points ?? 0}`} label="Points" color={colors.accent} />
          <View style={{ width: 10 }} />
          <StatBadge value={`#${student?.rank ?? "–"}`} label="Rank" color={colors.purple} />
          <View style={{ width: 10 }} />
          <StatBadge value={completedLessons.length} label="Lessons Done" color={colors.sky} />
        </View>

        {/* AI Learning Banner */}
        <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/student/explore" as any); }}
          style={styles.aiLearnBanner}>
          <View style={styles.aiLearnLeft}>
            <View style={styles.aiNewBadge}><Text style={styles.aiNewTxt}>⭐ FEATURED</Text></View>
            <Text style={styles.aiLearnTitle}>🧠 AI Learning Hub</Text>
            <Text style={styles.aiLearnSub}>{completedLessons.length > 0 ? `${completedLessons.length} lesson${completedLessons.length > 1 ? "s" : ""} completed!` : "Start your Grade 4 AI journey"}</Text>
          </View>
          <View style={styles.aiLearnRight}>
            <Text style={styles.aiLearnEmoji}>✨</Text>
            <Text style={styles.aiLearnCount}>{SEED_AI_LESSONS_COUNT} lessons</Text>
          </View>
        </Pressable>

        {/* Badges */}
        {student && student.badges.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Badges 🏅</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {student.badges.map((badge) => (
                <View key={badge} style={[styles.badge, { backgroundColor: colors.accent + "22", borderColor: colors.accent }]}>
                  <Text style={[styles.badgeText, { color: colors.accent }]}>🏅 {badge}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Today's Timetable */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Classes</Text>
            <Pressable onPress={() => router.push("/student/timetable" as any)}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
            </Pressable>
          </View>
          {todaySchedule.map((entry) => (
            <View key={entry.id} style={[styles.ttCard, { backgroundColor: colors.card }]}>
              <View style={[styles.ttColorDot, { backgroundColor: SUBJECT_COLORS[entry.subject] ?? colors.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.ttSubject, { color: colors.foreground }]}>{entry.subject}</Text>
                <Text style={[styles.ttMeta, { color: colors.mutedForeground }]}>{entry.time} · {entry.teacher}</Text>
              </View>
              <Text style={[styles.ttRoom, { color: colors.mutedForeground }]}>{entry.room}</Text>
            </View>
          ))}
        </View>

        {/* Homework Reminder */}
        {pendingHW > 0 && (
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/student/homework" as any); }}
            style={[styles.hwBanner, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}>
            <Text style={{ fontSize: 24 }}>📚</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.hwBannerTitle, { color: colors.warning }]}>{pendingHW} homework {pendingHW === 1 ? "task" : "tasks"} pending!</Text>
              <Text style={[styles.hwBannerSub, { color: colors.mutedForeground }]}>Tap to view and submit</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warning} />
          </Pressable>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {[
              { icon: "school-outline", label: "Take Quiz", color: colors.primary, route: "/student/quizzes" },
              { icon: "flash-outline", label: "AI Challenges", color: "#F59E0B", route: "/student/explore" },
              { icon: "trophy-outline", label: "Leaderboard", color: colors.accent, route: "/student/leaderboard" },
              { icon: "calendar-outline", label: "Timetable", color: colors.sky, route: "/student/timetable" },
            ].map((action) => (
              <Pressable key={action.label}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(action.route as any); }}
                style={({ pressed }) => [styles.quickBtn, { backgroundColor: action.color + "18" }, pressed && { opacity: 0.7 }]}>
                <Ionicons name={action.icon as any} size={26} color={action.color} />
                <Text style={[styles.quickLabel, { color: action.color }]}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Profile / Settings Modal */}
      <Modal visible={showProfile} animationType="slide" transparent onRequestClose={() => setShowProfile(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowProfile(false)}>
          <Pressable style={[styles.profileSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={styles.profileHero}>
              <Text style={styles.profileAvatarLg}>{student?.avatar ?? "🧑"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.profileName, { color: colors.foreground }]}>{student?.name}</Text>
                <Text style={[styles.profileMeta, { color: colors.mutedForeground }]}>Grade {student?.grade} · Class {student?.class}</Text>
                <Text style={[styles.profilePoints, { color: colors.accent }]}>⭐ {student?.points} pts • #{student?.rank}</Text>
              </View>
            </View>
            {[
              { icon: "happy-outline", label: "Change Avatar", onPress: () => { setShowProfile(false); setTimeout(() => setShowAvatarPicker(true), 300); } },
              { icon: "lock-closed-outline", label: "Change Password", onPress: () => { setShowProfile(false); setTimeout(() => setShowChangePw(true), 300); } },
            ].map((item) => (
              <Pressable key={item.label} onPress={item.onPress} style={[styles.settingsRow, { borderTopColor: colors.border }]}>
                <View style={[styles.settingsIcon, { backgroundColor: colors.muted }]}>
                  <Ionicons name={item.icon as any} size={18} color={colors.foreground} />
                </View>
                <Text style={[styles.settingsLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
              </Pressable>
            ))}
            <Pressable onPress={handleLogout} style={[styles.logoutRow, { backgroundColor: "#FEF2F2", borderRadius: 14, marginTop: 12 }]}>
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontFamily: "Inter_600SemiBold", fontSize: 15 }}>Sign Out</Text>
            </Pressable>
            <Pressable onPress={() => setShowProfile(false)} style={[styles.closeBtnBottom, { backgroundColor: colors.muted, borderRadius: 14, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Avatar Picker Modal */}
      <Modal visible={showAvatarPicker} animationType="slide" transparent onRequestClose={() => setShowAvatarPicker(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowAvatarPicker(false)}>
          <Pressable style={[styles.avatarModal, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.avatarModalTitle, { color: colors.foreground }]}>Choose Your Avatar</Text>
            <ScrollView contentContainerStyle={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((a) => (
                <Pressable key={a} onPress={() => handleAvatarSelect(a)}
                  style={[styles.avatarOption, { backgroundColor: student?.avatar === a ? colors.primary + "33" : colors.muted, borderColor: student?.avatar === a ? colors.primary : "transparent" }]}>
                  <Text style={styles.avatarEmoji}>{a}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setShowAvatarPicker(false)} style={[styles.closeBtnBottom, { backgroundColor: colors.muted, borderRadius: 14, marginTop: 12 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={showChangePw} animationType="slide" transparent onRequestClose={() => setShowChangePw(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowChangePw(false)}>
          <Pressable style={[styles.pwSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.pwTitle, { color: colors.foreground }]}>🔒 Change Password</Text>
            {[
              { label: "Current Password", val: currentPw, set: setCurrentPw },
              { label: "New Password", val: newPw, set: setNewPw },
              { label: "Confirm New Password", val: confirmPw, set: setConfirmPw },
            ].map((f) => (
              <View key={f.label} style={{ marginBottom: 14 }}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{f.label.toUpperCase()}</Text>
                <TextInput secureTextEntry style={[styles.pwInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                  placeholder={f.label} placeholderTextColor={colors.mutedForeground} value={f.val} onChangeText={f.set} />
              </View>
            ))}
            <Pressable onPress={handleChangePw} style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: pwLoading ? 0.7 : 1 }]}>
              <Text style={styles.saveBtnTxt}>{pwLoading ? "Saving..." : "Save New Password"}</Text>
            </Pressable>
            <Pressable onPress={() => setShowChangePw(false)} style={[styles.closeBtnBottom, { backgroundColor: colors.muted, borderRadius: 14, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const SEED_AI_LESSONS_COUNT = 20;

const styles = StyleSheet.create({
  hero: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, gap: 10 },
  heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_500Medium" },
  heroName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  heroClass: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 28 },
  editAvatarBadge: { position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  statsRow: { flexDirection: "row", paddingHorizontal: 16, marginBottom: 16 },
  aiLearnBanner: { marginHorizontal: 16, marginBottom: 20, borderRadius: 18, backgroundColor: "#4F46E5", flexDirection: "row", padding: 18, alignItems: "center" },
  aiLearnLeft: { flex: 1 },
  aiNewBadge: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start", marginBottom: 6 },
  aiNewTxt: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.5 },
  aiLearnTitle: { color: "#fff", fontSize: 19, fontFamily: "Inter_700Bold", marginBottom: 4 },
  aiLearnSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  aiLearnRight: { alignItems: "center" },
  aiLearnEmoji: { fontSize: 36 },
  aiLearnCount: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 4 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 10 },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  badge: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  badgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  ttCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  ttColorDot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  ttSubject: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  ttMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  ttRoom: { fontSize: 12, fontFamily: "Inter_500Medium" },
  hwBanner: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, borderRadius: 14, borderWidth: 1.5, padding: 14, marginBottom: 20 },
  hwBannerTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  hwBannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  // Modals
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  profileSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  profileHero: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 20, padding: 14, borderRadius: 16, backgroundColor: "#F5F3FF" },
  profileAvatarLg: { fontSize: 46 },
  profileName: { fontSize: 18, fontFamily: "Inter_700Bold" },
  profileMeta: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  profilePoints: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderTopWidth: 1 },
  settingsIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  settingsLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  logoutRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  closeBtnBottom: { paddingVertical: 14, alignItems: "center" },
  avatarModal: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, maxHeight: "80%" },
  avatarModalTitle: { fontSize: 19, fontFamily: "Inter_700Bold", marginBottom: 16 },
  avatarGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  avatarOption: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  avatarEmoji: { fontSize: 26 },
  pwSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  pwTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 20 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 6, letterSpacing: 0.5 },
  pwInput: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, fontFamily: "Inter_400Regular", borderWidth: 1 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  saveBtnTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
