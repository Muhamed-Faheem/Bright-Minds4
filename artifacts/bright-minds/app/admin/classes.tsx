import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Keyboard, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { GradeConfig } from "@/data/aiLessons";

export default function AdminClassesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { grades, addGrade, updateGrade, removeGrade } = useData();

  const [newGradeNum, setNewGradeNum] = useState("");
  const [newDivision, setNewDivision] = useState<Record<string, string>>({});

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleAddGrade = () => {
    const num = newGradeNum.trim();
    if (!num) return;
    if (grades.some((g) => g.grade === num)) {
      Alert.alert("Exists", `Grade ${num} already exists.`);
      return;
    }
    addGrade({ grade: num, label: `Grade ${num}`, classes: [] });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNewGradeNum("");
    Keyboard.dismiss();
  };

  const handleAddDivision = (g: GradeConfig) => {
    const div = (newDivision[g.grade] ?? "").trim().toUpperCase();
    if (!div) return;
    const className = `${g.grade}${div}`;
    if (g.classes.includes(className)) {
      Alert.alert("Exists", `${className} already exists in Grade ${g.grade}.`);
      return;
    }
    updateGrade({ ...g, classes: [...g.classes, className] });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNewDivision((prev) => ({ ...prev, [g.grade]: "" }));
    Keyboard.dismiss();
  };

  const [deletingGradeId, setDeletingGradeId] = useState<string | null>(null);

  const handleRemoveDivision = (g: GradeConfig, cls: string) => {
    updateGrade({ ...g, classes: g.classes.filter((c) => c !== cls) });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleRemoveGrade = (gradeId: string) => {
    const g = grades.find((gr) => gr.grade === gradeId);
    if (!g) return;
    removeGrade(gradeId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    setDeletingGradeId(null);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={grades}
        keyExtractor={(item) => item.grade}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt + 16, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={[styles.pageTitle, { color: colors.foreground }]}>Grades & Divisions</Text>
            <Text style={[styles.pageSubtitle, { color: colors.mutedForeground }]}>
              Manage school grades and their class divisions
            </Text>

            {/* Add Grade */}
            <View style={[styles.addGradeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>Add New Grade</Text>
              <View style={styles.addRow}>
                <View style={[styles.inputWrap, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Text style={[styles.gradePrefix, { color: colors.mutedForeground }]}>Grade</Text>
                  <TextInput
                    style={[styles.gradeInput, { color: colors.foreground }]}
                    placeholder="e.g. 7"
                    placeholderTextColor={colors.mutedForeground}
                    value={newGradeNum}
                    onChangeText={setNewGradeNum}
                    keyboardType="numeric"
                    returnKeyType="done"
                    onSubmitEditing={handleAddGrade}
                  />
                </View>
                <Pressable onPress={handleAddGrade} style={[styles.addBtn, { backgroundColor: "#EF4444" }]}>
                  <Ionicons name="add" size={20} color="#fff" />
                  <Text style={styles.addBtnText}>Add Grade</Text>
                </Pressable>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 40 }}>🏫</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No grades yet. Add one above.</Text>
          </View>
        }
        renderItem={({ item: g }) => (
          <View style={[styles.gradeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Grade header */}
            <View style={styles.gradeHeader}>
              <View style={[styles.gradeBadge, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.gradeBadgeText}>Grade {g.grade}</Text>
              </View>
              <Text style={[styles.divCount, { color: colors.mutedForeground }]}>
                {g.classes.length} division{g.classes.length !== 1 ? "s" : ""}
              </Text>
              {deletingGradeId === g.grade ? (
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <Pressable onPress={() => setDeletingGradeId(null)} style={[styles.deleteGradeBtn, { backgroundColor: colors.muted, borderRadius: 6, padding: 4 }]}>
                    <Ionicons name="close" size={15} color={colors.mutedForeground} />
                  </Pressable>
                  <Pressable onPress={() => handleRemoveGrade(g.grade)} style={[styles.deleteGradeBtn, { backgroundColor: "#EF4444", borderRadius: 6, padding: 4 }]}>
                    <Ionicons name="checkmark" size={15} color="#fff" />
                  </Pressable>
                </View>
              ) : (
                <Pressable onPress={() => setDeletingGradeId(g.grade)} style={styles.deleteGradeBtn}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                </Pressable>
              )}
            </View>

            {/* Existing divisions */}
            {g.classes.length > 0 ? (
              <View style={styles.chipsWrap}>
                {g.classes.map((cls) => (
                  <View key={cls} style={[styles.divChip, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.divChipText, { color: colors.foreground }]}>{cls}</Text>
                    <Pressable onPress={() => handleRemoveDivision(g, cls)} hitSlop={6}>
                      <Ionicons name="close-circle" size={16} color="#EF4444" />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={[styles.noDivText, { color: colors.mutedForeground }]}>No divisions yet</Text>
            )}

            {/* Add division row */}
            <View style={styles.addDivRow}>
              <View style={[styles.divInputWrap, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Text style={[styles.divPrefix, { color: colors.mutedForeground }]}>{g.grade}</Text>
                <TextInput
                  style={[styles.divInput, { color: colors.foreground }]}
                  placeholder="A"
                  placeholderTextColor={colors.mutedForeground}
                  value={newDivision[g.grade] ?? ""}
                  onChangeText={(t) => setNewDivision((prev) => ({ ...prev, [g.grade]: t }))}
                  autoCapitalize="characters"
                  maxLength={3}
                  returnKeyType="done"
                  onSubmitEditing={() => handleAddDivision(g)}
                />
              </View>
              <Pressable onPress={() => handleAddDivision(g)} style={[styles.addDivBtn, { backgroundColor: colors.primary }]}>
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={styles.addDivBtnText}>Add Division</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16, lineHeight: 18 },
  addGradeCard: { borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1 },
  cardTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 12 },
  addRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  inputWrap: { flex: 1, flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, height: 44 },
  gradePrefix: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginRight: 6 },
  gradeInput: { flex: 1, fontSize: 15, fontFamily: "Inter_600SemiBold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  gradeCard: { borderRadius: 16, padding: 16, marginBottom: 14, borderWidth: 1 },
  gradeHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 8 },
  gradeBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  gradeBadgeText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  divCount: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  deleteGradeBtn: { padding: 4 },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  divChip: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  divChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  noDivText: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 12, fontStyle: "italic" },
  addDivRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  divInputWrap: { width: 100, flexDirection: "row", alignItems: "center", borderRadius: 10, borderWidth: 1, paddingHorizontal: 10, height: 40 },
  divPrefix: { fontSize: 14, fontFamily: "Inter_700Bold", marginRight: 2 },
  divInput: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  addDivBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 10, paddingVertical: 10 },
  addDivBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  emptyBox: { alignItems: "center", marginTop: 48, gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
