import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { students, teachers, registrations, homework, quizzes } = useData();
  const admin = user?.role === "admin" ? user : null;

  const pending = registrations.filter((r) => r.status === "pending");
  const approved = registrations.filter((r) => r.status === "approved");
  const rejected = registrations.filter((r) => r.status === "rejected");

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace("/login");
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: "#EF4444" }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerSub}>Admin Panel</Text>
          <Text style={styles.headerName}>{admin?.name ?? "Admin"}</Text>
          <Text style={styles.headerInfo}>Abdul Ahad's School · Grade 4S</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={{ fontSize: 36 }}>{admin?.avatar ?? "👨‍💼"}</Text>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="rgba(255,255,255,0.85)" />
          </Pressable>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.grid}>
        {[
          { label: "Students", value: students.length, icon: "people", color: colors.primary, route: "/admin/students" },
          { label: "Teachers", value: teachers.length, icon: "school", color: colors.green, route: "/admin/teachers" },
          { label: "Pending Requests", value: pending.length, icon: "person-add", color: colors.warning, route: "/admin/registrations" },
          { label: "Homework", value: homework.length, icon: "book", color: colors.sky, route: null },
          { label: "Quizzes", value: quizzes.length, icon: "help-circle", color: colors.purple, route: null },
          { label: "Approved", value: approved.length, icon: "checkmark-circle", color: colors.success, route: "/admin/registrations" },
        ].map((stat) => (
          <Pressable key={stat.label} onPress={() => stat.route && router.push(stat.route as any)}
            style={({ pressed }) => [styles.statCard, { backgroundColor: stat.color + "18" }, pressed && stat.route && { opacity: 0.7 }]}>
            <Ionicons name={stat.icon as any} size={26} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Pending Requests Alert */}
      {pending.length > 0 && (
        <Pressable onPress={() => router.push("/admin/registrations" as any)}
          style={[styles.alertCard, { backgroundColor: colors.warning + "22", borderColor: colors.warning }]}>
          <Ionicons name="notifications" size={22} color={colors.warning} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.alertTitle, { color: colors.warning }]}>
              {pending.length} pending registration{pending.length !== 1 ? "s" : ""}!
            </Text>
            <Text style={[styles.alertSub, { color: colors.mutedForeground }]}>Tap to review and approve</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.warning} />
        </Pressable>
      )}

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Manage School</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: "people-outline", label: "Manage Students", color: colors.primary, route: "/admin/students" },
            { icon: "school-outline", label: "Manage Teachers", color: colors.green, route: "/admin/teachers" },
            { icon: "person-add-outline", label: "Registration Requests", color: colors.warning, route: "/admin/registrations" },
          ].map((action) => (
            <Pressable key={action.label} onPress={() => router.push(action.route as any)}
              style={({ pressed }) => [styles.actionCard, { backgroundColor: action.color + "18" }, pressed && { opacity: 0.7 }]}>
              <Ionicons name={action.icon as any} size={28} color={action.color} />
              <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Recent Registrations */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Registrations</Text>
        {registrations.slice(0, 5).map((reg) => (
          <View key={reg.id} style={[styles.regRow, { backgroundColor: colors.card }]}>
            <View style={[styles.statusDot, { backgroundColor: reg.status === "approved" ? colors.success : reg.status === "rejected" ? colors.destructive : colors.warning }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.regName, { color: colors.foreground }]}>{reg.name}</Text>
              <Text style={[styles.regMeta, { color: colors.mutedForeground }]}>@{reg.username} · {reg.role} · {new Date(reg.createdAt).toLocaleDateString()}</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: reg.status === "approved" ? colors.success + "22" : reg.status === "rejected" ? colors.destructive + "22" : colors.warning + "22"
            }]}>
              <Text style={[styles.statusText, {
                color: reg.status === "approved" ? colors.success : reg.status === "rejected" ? colors.destructive : colors.warning
              }]}>{reg.status}</Text>
            </View>
          </View>
        ))}
        {registrations.length === 0 && (
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No registration requests yet</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, alignItems: "center" },
  headerSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  headerName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  headerInfo: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  headerRight: { alignItems: "center", gap: 8 },
  logoutBtn: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, padding: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { width: "47%", borderRadius: 14, padding: 14, alignItems: "center", gap: 6 },
  statValue: { fontSize: 28, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  alertCard: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, borderRadius: 14, borderWidth: 1.5, padding: 14, marginBottom: 16 },
  alertTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  alertSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  section: { paddingHorizontal: 16, marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 12 },
  actionsGrid: { gap: 10 },
  actionCard: { borderRadius: 16, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  actionLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  regRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, gap: 10 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  regName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  regMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "capitalize" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
});
