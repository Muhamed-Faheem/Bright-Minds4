import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Platform, Pressable, StyleSheet, Text, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { RegistrationRequest } from "@/data/seedData";

export default function AdminRegistrationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { registrations, approveRegistration, rejectRegistration } = useData();
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<"approve" | "reject" | null>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const filtered = registrations.filter((r) => filter === "all" || r.status === filter);

  const startConfirm = (id: string, action: "approve" | "reject") => {
    setConfirmingId(id);
    setConfirmAction(action);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const cancelConfirm = () => { setConfirmingId(null); setConfirmAction(null); };

  const doConfirm = (req: RegistrationRequest) => {
    if (confirmAction === "approve") {
      approveRegistration(req.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      rejectRegistration(req.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    setConfirmingId(null);
    setConfirmAction(null);
  };

  const pendingCount = registrations.filter((r) => r.status === "pending").length;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <>
            <Text style={[styles.title, { color: colors.foreground }]}>Registrations 📋</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {pendingCount} pending approval{pendingCount !== 1 ? "s" : ""}
            </Text>
            <View style={styles.filterRow}>
              {(["pending", "all", "approved", "rejected"] as const).map((f) => {
                const count = f === "all" ? registrations.length : registrations.filter((r) => r.status === f).length;
                return (
                  <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterBtn, {
                    backgroundColor: filter === f ? (f === "pending" ? colors.warning : f === "approved" ? colors.success : f === "rejected" ? colors.destructive : colors.primary) : colors.muted
                  }]}>
                    <Text style={[styles.filterText, { color: filter === f ? "#fff" : colors.mutedForeground }]}>
                      {f.charAt(0).toUpperCase() + f.slice(1)} {count > 0 ? `(${count})` : ""}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card, borderLeftColor: item.status === "approved" ? colors.success : item.status === "rejected" ? colors.destructive : colors.warning }]}>
            <View style={styles.cardTop}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardName, { color: colors.foreground }]}>{item.name}</Text>
                <Text style={[styles.cardMeta, { color: colors.mutedForeground }]}>@{item.username} · {item.role}</Text>
                {item.role === "student" && <Text style={[styles.cardDetail, { color: colors.mutedForeground }]}>Class: {item.class ?? "4S"} · {item.isIslamic ? "Islamic" : "General"}</Text>}
                {item.role === "teacher" && <Text style={[styles.cardDetail, { color: colors.mutedForeground }]}>Subject: {item.subject ?? "N/A"}</Text>}
                <Text style={[styles.cardDate, { color: colors.mutedForeground }]}>Requested: {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</Text>
              </View>
              <View style={[styles.statusBadge, {
                backgroundColor: item.status === "approved" ? colors.success + "22" : item.status === "rejected" ? colors.destructive + "22" : colors.warning + "22"
              }]}>
                <Text style={[styles.statusText, { color: item.status === "approved" ? colors.success : item.status === "rejected" ? colors.destructive : colors.warning }]}>
                  {item.status === "approved" ? "✓ Approved" : item.status === "rejected" ? "✗ Rejected" : "⏳ Pending"}
                </Text>
              </View>
            </View>
            {item.status === "pending" && (
              confirmingId === item.id ? (
                <View>
                  <Text style={[styles.confirmText, { color: colors.foreground }]}>
                    {confirmAction === "approve"
                      ? `Approve ${item.name} as a ${item.role}?`
                      : `Reject ${item.name}'s request?`}
                  </Text>
                  <View style={styles.actionRow}>
                    <Pressable onPress={cancelConfirm} style={[styles.rejectBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                      <Ionicons name="close" size={16} color={colors.mutedForeground} />
                      <Text style={[styles.rejectText, { color: colors.mutedForeground }]}>Cancel</Text>
                    </Pressable>
                    <Pressable onPress={() => doConfirm(item)}
                      style={[styles.approveBtn, { backgroundColor: confirmAction === "approve" ? colors.success : colors.destructive }]}>
                      <Ionicons name={confirmAction === "approve" ? "checkmark" : "close"} size={16} color="#fff" />
                      <Text style={styles.approveBtnText}>{confirmAction === "approve" ? "Yes, Approve" : "Yes, Reject"}</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.actionRow}>
                  <Pressable onPress={() => startConfirm(item.id, "reject")} style={[styles.rejectBtn, { backgroundColor: colors.destructive + "18", borderColor: colors.destructive }]}>
                    <Ionicons name="close" size={16} color={colors.destructive} />
                    <Text style={[styles.rejectText, { color: colors.destructive }]}>Reject</Text>
                  </Pressable>
                  <Pressable onPress={() => startConfirm(item.id, "approve")} style={[styles.approveBtn, { backgroundColor: colors.success }]}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.approveBtnText}>Approve & Create Account</Text>
                  </Pressable>
                </View>
              )
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="person-add-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {filter === "pending" ? "No pending requests" : `No ${filter} registrations`}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 14 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  filterBtn: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  filterText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  card: { borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 10 },
  cardName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  cardMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  cardDetail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  cardDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  confirmText: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  actionRow: { flexDirection: "row", gap: 10 },
  rejectBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 10, borderWidth: 1.5 },
  rejectText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  approveBtn: { flex: 2, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 10 },
  approveBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium", textAlign: "center" },
});
