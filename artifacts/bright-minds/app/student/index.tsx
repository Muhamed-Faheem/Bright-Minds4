import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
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
  const { user, logout, updateAvatar } = useAuth();
  const { homework, aiCards, getTodayTimetable } = useData();

  const student = user?.role === "student" ? user : null;
  const todaySchedule = useMemo(() => getTodayTimetable().slice(0, 3), [getTodayTimetable]);
  const pendingHW = homework.filter((hw) => !hw.submissions.some((s) => s.studentId === student?.id)).length;
  const todayCard = aiCards[new Date().getDay() % aiCards.length];

  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace("/login");
  };

  const handleAvatarSelect = (a: string) => {
    updateAvatar(a);
    setShowAvatarPicker(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <>
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Header */}
        <View style={[styles.hero, { backgroundColor: colors.primary }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroGreet}>Good Morning! 🌟</Text>
            <Text style={styles.heroName}>{student?.name ?? "Student"}</Text>
            <Text style={styles.heroClass}>Grade 4 • Class 4S</Text>
          </View>
          <Pressable onPress={() => setShowAvatarPicker(true)} style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{student?.avatar ?? "🧑"}</Text>
            <View style={styles.editAvatarBadge}>
              <Ionicons name="pencil" size={8} color="#fff" />
            </View>
          </Pressable>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.85)" />
          </Pressable>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <StatBadge value={`⭐ ${student?.points ?? 0}`} label="Points" color={colors.accent} />
          <View style={{ width: 10 }} />
          <StatBadge value={`#${student?.rank ?? "–"}`} label="Rank" color={colors.purple} />
          <View style={{ width: 10 }} />
          <StatBadge value={pendingHW} label="Due HW" color={colors.sky} />
        </View>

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
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/student/homework" as any); }}
            style={[styles.hwBanner, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}
          >
            <Text style={{ fontSize: 24 }}>📚</Text>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.hwBannerTitle, { color: colors.warning }]}>
                {pendingHW} homework {pendingHW === 1 ? "task" : "tasks"} pending!
              </Text>
              <Text style={[styles.hwBannerSub, { color: colors.mutedForeground }]}>Tap to view and submit</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warning} />
          </Pressable>
        )}

        {/* AI Learning Card */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Today's Learning</Text>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push("/student/explore" as any); }}
            style={[styles.aiCard, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.aiEmoji}>{todayCard.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.aiTitle}>{todayCard.title}</Text>
              <Text style={styles.aiPreview} numberOfLines={2}>{todayCard.content.replace(/\*\*/g, "")}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Actions</Text>
          <View style={styles.quickGrid}>
            {[
              { icon: "school-outline", label: "Take Quiz", color: colors.primary, route: "/student/quizzes" },
              { icon: "flash-outline", label: "Daily Challenge", color: colors.orange, route: "/student/explore" },
              { icon: "trophy-outline", label: "Leaderboard", color: colors.accent, route: "/student/leaderboard" },
              { icon: "calendar-outline", label: "Timetable", color: colors.sky, route: "/student/timetable" },
            ].map((action) => (
              <Pressable
                key={action.label}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.push(action.route as any); }}
                style={({ pressed }) => [styles.quickBtn, { backgroundColor: action.color + "18" }, pressed && { opacity: 0.7 }]}
              >
                <Ionicons name={action.icon as any} size={26} color={action.color} />
                <Text style={[styles.quickLabel, { color: action.color }]}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Avatar Picker Modal */}
      <Modal visible={showAvatarPicker} animationType="slide" transparent onRequestClose={() => setShowAvatarPicker(false)}>
        <View style={styles.avatarModalOverlay}>
          <View style={[styles.avatarModal, { backgroundColor: colors.card }]}>
            <View style={styles.avatarModalHeader}>
              <Text style={[styles.avatarModalTitle, { color: colors.foreground }]}>Choose Your Avatar</Text>
              <Pressable onPress={() => setShowAvatarPicker(false)}>
                <Ionicons name="close" size={22} color={colors.foreground} />
              </Pressable>
            </View>
            <View style={styles.avatarGrid}>
              {AVATAR_OPTIONS.map((a) => (
                <Pressable
                  key={a}
                  onPress={() => handleAvatarSelect(a)}
                  style={[styles.avatarOption, {
                    backgroundColor: student?.avatar === a ? colors.primary + "33" : colors.muted,
                    borderColor: student?.avatar === a ? colors.primary : "transparent",
                  }]}
                >
                  <Text style={styles.avatarEmoji}>{a}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, gap: 10 },
  heroGreet: { color: "rgba(255,255,255,0.8)", fontSize: 14, fontFamily: "Inter_500Medium" },
  heroName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  heroClass: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 28 },
  editAvatarBadge: { position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  logoutBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, padding: 8 },
  statsRow: { flexDirection: "row", paddingHorizontal: 16, marginBottom: 20 },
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
  aiCard: { flexDirection: "row", alignItems: "center", borderRadius: 16, padding: 16, gap: 12 },
  aiEmoji: { fontSize: 32 },
  aiTitle: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  aiPreview: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4, lineHeight: 16 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickBtn: { width: "47%", borderRadius: 16, padding: 16, alignItems: "center", gap: 8 },
  quickLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  avatarModalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  avatarModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  avatarModalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  avatarModalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  avatarGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  avatarOption: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 2 },
  avatarEmoji: { fontSize: 26 },
});
