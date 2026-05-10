import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { GradeConfig } from "@/data/aiLessons";

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, changePassword } = useAuth();
  const { students, teachers, registrations, homework, quizzes, grades, addGrade } = useData();
  const admin = user?.role === "admin" ? user : null;

  const pending = registrations.filter((r) => r.status === "pending");
  const approved = registrations.filter((r) => r.status === "approved");

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const [showProfile, setShowProfile] = useState(false);
  const [showChangePw, setShowChangePw] = useState(false);
  const [showAddGrade, setShowAddGrade] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  // Add Grade state
  const [newGradeNum, setNewGradeNum] = useState("");
  const [newClasses, setNewClasses] = useState<string[]>([]);
  const [newClassInput, setNewClassInput] = useState("");

  const closeProfile = () => setShowProfile(false);
  const closeChangePw = () => setShowChangePw(false);
  const closeAddGrade = () => { setShowAddGrade(false); setNewGradeNum(""); setNewClasses([]); setNewClassInput(""); };

  const handleLogout = async () => {
    closeProfile();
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
      closeChangePw();
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } else {
      Alert.alert("Error", res.message);
    }
  };

  const handleAddGrade = () => {
    const g = newGradeNum.trim();
    if (!g || isNaN(parseInt(g))) { Alert.alert("Invalid", "Please enter a valid grade number."); return; }
    if (grades.some((gr) => gr.grade === g)) { Alert.alert("Exists", `Grade ${g} already exists.`); return; }
    if (newClasses.length === 0) { Alert.alert("Missing", "Add at least one class."); return; }
    const newGrade: GradeConfig = { grade: g, label: `Grade ${g}`, classes: newClasses };
    addGrade(newGrade);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("✅ Added!", `Grade ${g} with ${newClasses.length} class(es) added.`);
    closeAddGrade();
  };

  const addClassToGrade = () => {
    const c = newClassInput.trim().toUpperCase();
    if (!c) return;
    if (newClasses.includes(c)) { Alert.alert("Exists", `Class ${c} already added.`); return; }
    setNewClasses((p) => [...p, c]);
    setNewClassInput("");
  };

  return (
    <>
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingTop: topPt, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: "#EF4444" }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerSub}>Admin Panel 🏫</Text>
            <Text style={styles.headerName}>{admin?.name ?? "Admin"}</Text>
            <Text style={styles.headerInfo}>Abdul Ahad's School</Text>
          </View>
          <Pressable onPress={() => { setShowProfile(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
            style={styles.avatarCircle}>
            <Text style={{ fontSize: 28 }}>{admin?.avatar ?? "👨‍💼"}</Text>
            <View style={styles.editBadge}><Ionicons name="settings-outline" size={9} color="#fff" /></View>
          </Pressable>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: "Students", value: students.length, icon: "people", color: "#6366F1", route: "/admin/students" },
            { label: "Teachers", value: teachers.length, icon: "school", color: "#22C55E", route: "/admin/teachers" },
            { label: "Pending", value: pending.length, icon: "person-add", color: "#F59E0B", route: "/admin/registrations" },
            { label: "Homework", value: homework.length, icon: "book", color: "#0EA5E9", route: null },
            { label: "Quizzes", value: quizzes.length, icon: "help-circle", color: "#A855F7", route: null },
            { label: "Approved", value: approved.length, icon: "checkmark-circle", color: "#22C55E", route: "/admin/registrations" },
          ].map((stat) => (
            <Pressable key={stat.label} onPress={() => stat.route && router.push(stat.route as any)}
              style={[styles.statCard, { backgroundColor: stat.color + "18" }]}>
              <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Pending Alert */}
        {pending.length > 0 && (
          <Pressable onPress={() => router.push("/admin/registrations" as any)}
            style={[styles.alertCard, { backgroundColor: "#FEF3C7", borderColor: "#F59E0B" }]}>
            <Ionicons name="notifications" size={22} color="#F59E0B" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.alertTitle, { color: "#B45309" }]}>{pending.length} pending registration{pending.length !== 1 ? "s" : ""}!</Text>
              <Text style={[styles.alertSub, { color: "#92400E" }]}>Tap to review and approve</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#F59E0B" />
          </Pressable>
        )}

        {/* Grade-wise Overview */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🏫 Grade-wise Overview</Text>
            <Pressable onPress={() => setShowAddGrade(true)}
              style={[styles.addGradeBtn, { backgroundColor: "#EF4444" }]}>
              <Ionicons name="add" size={14} color="#fff" />
              <Text style={styles.addGradeBtnTxt}>Add Grade</Text>
            </Pressable>
          </View>
          {grades.map((g) => {
            const gradeStudents = students.filter((s) => s.grade === g.grade);
            return (
              <View key={g.grade} style={[styles.gradeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={[styles.gradeBadge, { backgroundColor: g.grade === "4" ? "#EF4444" : "#EEF2FF" }]}>
                  <Text style={[styles.gradeBadgeTxt, { color: g.grade === "4" ? "#fff" : "#6366F1" }]}>G{g.grade}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.gradeLabel, { color: colors.foreground }]}>{g.label}</Text>
                  <View style={styles.gradeClasses}>
                    {g.classes.map((cls) => {
                      const clsStudents = students.filter((s) => s.class === cls);
                      return (
                        <View key={cls} style={[styles.classPill, { backgroundColor: clsStudents.length > 0 ? "#EEF2FF" : colors.muted }]}>
                          <Text style={[styles.classPillTxt, { color: clsStudents.length > 0 ? "#6366F1" : colors.mutedForeground }]}>{cls} ({clsStudents.length})</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={[styles.gradeCount, { color: g.grade === "4" ? "#EF4444" : "#6366F1" }]}>{gradeStudents.length}</Text>
                  <Text style={[styles.gradeCountLabel, { color: colors.mutedForeground }]}>students</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Manage School */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Manage School</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: "people-outline", label: "Manage Students", color: "#6366F1", route: "/admin/students" },
              { icon: "school-outline", label: "Manage Teachers", color: "#22C55E", route: "/admin/teachers" },
              { icon: "person-add-outline", label: "Registration Requests", color: "#F59E0B", route: "/admin/registrations" },
            ].map((action) => (
              <Pressable key={action.label} onPress={() => router.push(action.route as any)}
                style={[styles.actionCard, { backgroundColor: action.color + "18" }]}>
                <Ionicons name={action.icon as any} size={26} color={action.color} />
                <Text style={[styles.actionLabel, { color: action.color }]}>{action.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={action.color} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Registrations */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Registrations</Text>
          {registrations.slice(0, 5).map((reg) => (
            <View key={reg.id} style={[styles.regRow, { backgroundColor: colors.card }]}>
              <View style={[styles.statusDot, { backgroundColor: reg.status === "approved" ? "#22C55E" : reg.status === "rejected" ? "#EF4444" : "#F59E0B" }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.regName, { color: colors.foreground }]}>{reg.name}</Text>
                <Text style={[styles.regMeta, { color: colors.mutedForeground }]}>@{reg.username} · {reg.role} · {new Date(reg.createdAt).toLocaleDateString()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: reg.status === "approved" ? "#F0FDF4" : reg.status === "rejected" ? "#FEF2F2" : "#FEF3C7" }]}>
                <Text style={[styles.statusText, { color: reg.status === "approved" ? "#22C55E" : reg.status === "rejected" ? "#EF4444" : "#F59E0B" }]}>{reg.status}</Text>
              </View>
            </View>
          ))}
          {registrations.length === 0 && (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No registration requests yet</Text>
          )}
        </View>
      </ScrollView>

      {/* Profile Modal */}
      <Modal visible={showProfile} animationType="slide" transparent onRequestClose={closeProfile}>
        <Pressable style={styles.overlay} onPress={closeProfile}>
          <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={[styles.profileHero, { backgroundColor: "#FEF2F2" }]}>
              <Text style={{ fontSize: 46 }}>{admin?.avatar ?? "👨‍💼"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sheetTitle, { color: colors.foreground }]}>{admin?.name}</Text>
                <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>School Administrator</Text>
                <Text style={{ color: "#EF4444", fontFamily: "Inter_600SemiBold", fontSize: 12, marginTop: 4 }}>Full access</Text>
              </View>
            </View>
            <Pressable onPress={() => { closeProfile(); setTimeout(() => setShowChangePw(true), 300); }}
              style={[styles.settingsRow, { borderTopColor: colors.border }]}>
              <View style={[styles.settingsIcon, { backgroundColor: colors.muted }]}><Ionicons name="lock-closed-outline" size={18} color={colors.foreground} /></View>
              <Text style={[styles.settingsLabel, { color: colors.foreground }]}>Change Password</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
            </Pressable>
            <Pressable onPress={handleLogout} style={[styles.logoutRow, { backgroundColor: "#FEF2F2", borderRadius: 14, marginTop: 12 }]}>
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={{ color: "#EF4444", fontFamily: "Inter_600SemiBold", fontSize: 15 }}>Sign Out</Text>
            </Pressable>
            <Pressable onPress={closeProfile} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Change Password Modal */}
      <Modal visible={showChangePw} animationType="slide" transparent onRequestClose={closeChangePw}>
        <Pressable style={styles.overlay} onPress={closeChangePw}>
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
            <Pressable onPress={handleChangePw} style={[styles.saveBtn, { backgroundColor: "#EF4444", opacity: pwLoading ? 0.7 : 1, marginTop: 20 }]}>
              <Text style={styles.saveBtnTxt}>{pwLoading ? "Saving..." : "Save New Password"}</Text>
            </Pressable>
            <Pressable onPress={closeChangePw} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add Grade Modal */}
      <Modal visible={showAddGrade} animationType="slide" transparent onRequestClose={closeAddGrade}>
        <Pressable style={styles.overlay} onPress={closeAddGrade}>
          <Pressable style={[styles.bottomSheet, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>➕ Add New Grade</Text>
            <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>New grade will appear in all student & teacher sections</Text>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground, marginTop: 16 }]}>GRADE NUMBER</Text>
            <TextInput
              style={[styles.pwInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="e.g. 7" placeholderTextColor={colors.mutedForeground}
              value={newGradeNum} onChangeText={setNewGradeNum} keyboardType="numeric"
              returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground, marginTop: 14 }]}>ADD CLASSES</Text>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
              <TextInput
                style={[styles.pwInput, { flex: 1, backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder={`e.g. ${newGradeNum || "7"}A`} placeholderTextColor={colors.mutedForeground}
                value={newClassInput} onChangeText={setNewClassInput}
                autoCapitalize="characters" returnKeyType="done"
                onSubmitEditing={() => { addClassToGrade(); }} />
              <Pressable onPress={addClassToGrade} style={[styles.addClassBtn, { backgroundColor: "#EF4444" }]}>
                <Ionicons name="add" size={20} color="#fff" />
              </Pressable>
            </View>

            {newClasses.length > 0 && (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                {newClasses.map((c) => (
                  <Pressable key={c} onPress={() => setNewClasses((p) => p.filter((x) => x !== c))}
                    style={[styles.classPill, { backgroundColor: "#EF444422", flexDirection: "row", alignItems: "center", gap: 4 }]}>
                    <Text style={[styles.classPillTxt, { color: "#EF4444" }]}>{c}</Text>
                    <Ionicons name="close" size={10} color="#EF4444" />
                  </Pressable>
                ))}
              </View>
            )}
            {newClasses.length === 0 && (
              <Text style={{ color: colors.mutedForeground, fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8 }}>No classes added yet — tap + to add</Text>
            )}

            <Pressable onPress={handleAddGrade} style={[styles.saveBtn, { backgroundColor: "#EF4444", marginTop: 20 }]}>
              <Text style={styles.saveBtnTxt}>Add Grade {newGradeNum || "…"}</Text>
            </Pressable>
            <Pressable onPress={closeAddGrade} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 10 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, alignItems: "center", gap: 12 },
  headerSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular" },
  headerName: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginTop: 2 },
  headerInfo: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  editBadge: { position: "absolute", bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { width: "47%", borderRadius: 14, padding: 14, alignItems: "center", gap: 5 },
  statValue: { fontSize: 26, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  alertCard: { flexDirection: "row", alignItems: "center", marginHorizontal: 16, borderRadius: 14, borderWidth: 1.5, padding: 14, marginBottom: 16 },
  alertTitle: { fontSize: 14, fontFamily: "Inter_700Bold" },
  alertSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  addGradeBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  addGradeBtnTxt: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  gradeCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 14, padding: 14, borderWidth: 1, marginBottom: 10 },
  gradeBadge: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  gradeBadgeTxt: { fontSize: 13, fontFamily: "Inter_700Bold" },
  gradeLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  gradeClasses: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  classPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  classPillTxt: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  gradeCount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  gradeCountLabel: { fontSize: 10, fontFamily: "Inter_400Regular" },
  actionsGrid: { gap: 10 },
  actionCard: { borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  actionLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  regRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8, gap: 10 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  regName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  regMeta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold", textTransform: "capitalize" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 12 },
  // Modals
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  bottomSheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, maxHeight: "88%" },
  sheetTitle: { fontSize: 19, fontFamily: "Inter_700Bold" },
  sheetSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 3 },
  profileHero: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14, borderRadius: 16, marginBottom: 4, marginTop: 8 },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderTopWidth: 1 },
  settingsIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  settingsLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  logoutRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 15 },
  cancelBtn: { paddingVertical: 14, alignItems: "center", borderRadius: 14 },
  fieldLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 6, letterSpacing: 0.5 },
  pwInput: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, fontFamily: "Inter_400Regular", borderWidth: 1, marginBottom: 4 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center" },
  saveBtnTxt: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  addClassBtn: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
