import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Keyboard, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Parent } from "@/data/seedData";

function genId() { return "par_" + Date.now().toString() + Math.random().toString(36).substr(2, 6); }

const AVATARS = ["👨", "👩", "👴", "👵", "🧔", "👱", "🧑", "👦", "👧"];

export default function AdminParentsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { parents, students, addParent, removeParent } = useData();

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showChildPicker, setShowChildPicker] = useState(false);
  const [childSearch, setChildSearch] = useState("");

  const selectedChild = students.find((s) => s.id === selectedChildId);
  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(childSearch.toLowerCase()) ||
    s.username.toLowerCase().includes(childSearch.toLowerCase())
  );

  const resetForm = () => {
    setName(""); setUsername(""); setPassword(""); setSelectedChildId(""); setAvatar(AVATARS[0]);
  };

  const handleAdd = () => {
    Keyboard.dismiss();
    if (!name.trim()) { Alert.alert("Missing Info", "Please enter the parent's name."); return; }
    if (!username.trim()) { Alert.alert("Missing Info", "Please enter a username."); return; }
    if (password.length < 4) { Alert.alert("Missing Info", "Password must be at least 4 characters."); return; }
    if (!selectedChildId) { Alert.alert("Missing Info", "Please select a child."); return; }
    const taken = parents.some((p) => p.username.toLowerCase() === username.trim().toLowerCase());
    if (taken) { Alert.alert("Username Taken", "This username is already in use."); return; }

    const newParent: Parent = {
      id: genId(),
      name: name.trim(),
      username: username.trim().toLowerCase(),
      password,
      role: "parent",
      childId: selectedChildId,
      childName: selectedChild!.name,
      avatar,
    };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addParent(newParent);
    resetForm();
    setShowForm(false);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={parents}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.foreground }]}>Parents 👨‍👩‍👦</Text>
            <Pressable onPress={() => { resetForm(); setShowForm(true); }} style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addBtnText}>Add Parent</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No parents yet. Add one!</Text>
          </View>
        }
        renderItem={({ item }) => {
          const child = students.find((s) => s.id === item.childId);
          return (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.cardLeft}>
                <View style={[styles.avatar, { backgroundColor: "#EF4444" + "18" }]}>
                  <Text style={styles.avatarEmoji}>{item.avatar}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardName, { color: colors.foreground }]}>{item.name}</Text>
                  <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>@{item.username}</Text>
                  <View style={[styles.childBadge, { backgroundColor: "#6366F1" + "18" }]}>
                    <Ionicons name="person-outline" size={11} color="#6366F1" />
                    <Text style={[styles.childBadgeText, { color: "#6366F1" }]}>
                      {child?.name ?? item.childName}
                    </Text>
                  </View>
                </View>
              </View>
              {deletingId === item.id ? (
                <View style={styles.confirmRow}>
                  <Pressable onPress={() => setDeletingId(null)} style={[styles.iconBtn, { backgroundColor: colors.muted }]}>
                    <Ionicons name="close" size={16} color={colors.mutedForeground} />
                  </Pressable>
                  <Pressable onPress={() => { removeParent(item.id); setDeletingId(null); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }}
                    style={[styles.iconBtn, { backgroundColor: "#EF4444" }]}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={() => setDeletingId(item.id)} style={[styles.iconBtn, { backgroundColor: "#EF4444" + "18" }]}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                </Pressable>
              )}
            </View>
          );
        }}
      />

      {/* Add Parent Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, justifyContent: "flex-end" }}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowForm(false)} />
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Parent</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: 520 }}>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>AVATAR</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {AVATARS.map((a) => (
                  <Pressable key={a} onPress={() => setAvatar(a)}
                    style={[styles.avatarOption, { backgroundColor: avatar === a ? "#EF4444" + "22" : colors.muted, borderColor: avatar === a ? "#EF4444" : "transparent", borderWidth: 2 }]}>
                    <Text style={{ fontSize: 24 }}>{a}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>PARENT NAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="e.g. Mrs. Ahmed" placeholderTextColor={colors.mutedForeground}
                value={name} onChangeText={setName} returnKeyType="next" />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>USERNAME</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="e.g. parent.ahmed" placeholderTextColor={colors.mutedForeground}
                value={username} onChangeText={setUsername} autoCapitalize="none" returnKeyType="next" />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>PASSWORD</Text>
              <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Min 4 characters" placeholderTextColor={colors.mutedForeground}
                value={password} onChangeText={setPassword} secureTextEntry returnKeyType="next" />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>SELECT CHILD</Text>
              <Pressable onPress={() => { setChildSearch(""); setShowChildPicker(true); }}
                style={[styles.childPicker, { backgroundColor: colors.muted, borderColor: selectedChildId ? "#6366F1" : colors.border }]}>
                <Ionicons name="person-outline" size={16} color={selectedChildId ? "#6366F1" : colors.mutedForeground} />
                <Text style={[styles.childPickerText, { color: selectedChildId ? "#6366F1" : colors.mutedForeground }]}>
                  {selectedChild ? `${selectedChild.name} (${selectedChild.class})` : "Tap to select a student"}
                </Text>
                <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
              </Pressable>

              <Pressable onPress={handleAdd} style={[styles.saveBtn, { backgroundColor: "#EF4444" }]}>
                <Ionicons name="person-add-outline" size={16} color="#fff" />
                <Text style={styles.saveBtnText}>Add Parent Account</Text>
              </Pressable>
              <Pressable onPress={() => setShowForm(false)} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Child Picker Modal */}
      <Modal visible={showChildPicker} animationType="slide" transparent onRequestClose={() => setShowChildPicker(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowChildPicker(false)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Select Child</Text>
            <View style={[styles.searchRow, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={16} color={colors.mutedForeground} />
              <TextInput style={[styles.searchInput, { color: colors.foreground }]}
                placeholder="Search students..." placeholderTextColor={colors.mutedForeground}
                value={childSearch} onChangeText={setChildSearch} autoCapitalize="none" />
            </View>
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {filteredStudents.map((s) => (
                <Pressable key={s.id} onPress={() => { setSelectedChildId(s.id); setShowChildPicker(false); }}
                  style={[styles.childRow, { backgroundColor: selectedChildId === s.id ? "#6366F1" + "18" : colors.muted }]}>
                  <Text style={{ fontSize: 22 }}>{s.avatar}</Text>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.childRowName, { color: colors.foreground }]}>{s.name}</Text>
                    <Text style={[styles.childRowSub, { color: colors.mutedForeground }]}>@{s.username} · {s.class}</Text>
                  </View>
                  {selectedChildId === s.id && <Ionicons name="checkmark-circle" size={20} color="#6366F1" />}
                </Pressable>
              ))}
              {filteredStudents.length === 0 && (
                <Text style={[styles.emptyText, { color: colors.mutedForeground, textAlign: "center", paddingVertical: 20 }]}>No students found</Text>
              )}
            </ScrollView>
            <Pressable onPress={() => setShowChildPicker(false)} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 12 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  card: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1 },
  cardLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  avatarEmoji: { fontSize: 24 },
  cardName: { fontSize: 15, fontFamily: "Inter_700Bold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  childBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start", marginTop: 5 },
  childBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  confirmRow: { flexDirection: "row", gap: 6 },
  iconBtn: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 8, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  avatarOption: { width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 8 },
  childPicker: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 4 },
  childPickerText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 14, paddingVertical: 15, marginTop: 16 },
  saveBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 46, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  childRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8 },
  childRowName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  childRowSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
});
