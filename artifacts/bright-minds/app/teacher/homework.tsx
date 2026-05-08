import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Homework, SUBJECTS, SUBJECT_COLORS } from "@/data/seedData";

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export default function TeacherHomeworkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { homework, addHomework } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedHw, setSelectedHw] = useState<Homework | null>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const handleCreate = () => {
    if (!title.trim() || !instructions.trim() || !dueDate.trim()) {
      Alert.alert("Missing Info", "Please fill in all fields.");
      return;
    }
    const dateObj = new Date(dueDate);
    if (isNaN(dateObj.getTime())) {
      Alert.alert("Invalid Date", "Please enter date as YYYY-MM-DD (e.g. 2025-06-15)");
      return;
    }
    const newHw: Homework = {
      id: genId(),
      title: title.trim(),
      subject,
      instructions: instructions.trim(),
      dueDate: dateObj.toISOString(),
      class: teacher?.class ?? "4A",
      createdBy: teacher?.id ?? "t1",
      createdAt: new Date().toISOString(),
      submissions: [],
    };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addHomework(newHw);
    setTitle(""); setInstructions(""); setDueDate(""); setSubject(SUBJECTS[0]);
    setShowForm(false);
    Alert.alert("Created! 🎉", "Homework assigned to class 4A.");
  };

  const myHomework = homework.filter((hw) => hw.createdBy === teacher?.id || hw.class === teacher?.class);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={myHomework}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <View>
            <View style={styles.headerRow}>
              <Text style={[styles.title, { color: colors.foreground }]}>Homework 📚</Text>
              <Pressable
                onPress={() => setShowForm(true)}
                style={[styles.addBtn, { backgroundColor: colors.green }]}
              >
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>New</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const subColor = SUBJECT_COLORS[item.subject] ?? colors.primary;
          const sub = item.submissions.length;
          return (
            <Pressable
              onPress={() => setSelectedHw(item)}
              style={[styles.hwCard, { backgroundColor: colors.card, borderLeftColor: subColor }]}
            >
              <View style={styles.hwTop}>
                <View style={[styles.subTag, { backgroundColor: subColor + "22" }]}>
                  <Text style={[styles.subTagText, { color: subColor }]}>{item.subject}</Text>
                </View>
                <View style={[styles.subBadge, { backgroundColor: sub > 0 ? colors.success + "22" : colors.muted }]}>
                  <Text style={[styles.subBadgeText, { color: sub > 0 ? colors.success : colors.mutedForeground }]}>
                    {sub} submission{sub !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>
              <Text style={[styles.hwTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.hwInstr, { color: colors.mutedForeground }]} numberOfLines={2}>{item.instructions}</Text>
              <Text style={[styles.hwDue, { color: colors.mutedForeground }]}>
                Due: {new Date(item.dueDate).toLocaleDateString()}
              </Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No homework yet. Create one!</Text>
          </View>
        }
      />

      {/* Create Form Modal */}
      <Modal visible={showForm} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView>
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>Create Homework</Text>
                <Pressable onPress={() => setShowForm(false)}>
                  <Ionicons name="close" size={22} color={colors.foreground} />
                </Pressable>
              </View>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>TITLE</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Homework title"
                placeholderTextColor={colors.mutedForeground}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectRow}>
                {SUBJECTS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSubject(s)}
                    style={[
                      styles.subjectChip,
                      { backgroundColor: subject === s ? SUBJECT_COLORS[s] ?? colors.primary : colors.muted },
                    ]}
                  >
                    <Text style={[styles.subjectChipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.label, { color: colors.mutedForeground }]}>INSTRUCTIONS</Text>
              <TextInput
                style={[styles.input, styles.multiline, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="Describe the homework task..."
                placeholderTextColor={colors.mutedForeground}
                value={instructions}
                onChangeText={setInstructions}
                multiline
                numberOfLines={4}
              />

              <Text style={[styles.label, { color: colors.mutedForeground }]}>DUE DATE (YYYY-MM-DD)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                placeholder="e.g. 2025-06-20"
                placeholderTextColor={colors.mutedForeground}
                value={dueDate}
                onChangeText={setDueDate}
              />

              <Pressable onPress={handleCreate} style={[styles.createBtn, { backgroundColor: colors.green }]}>
                <Text style={styles.createBtnText}>Assign to Class 4A</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Submissions Modal */}
      <Modal visible={!!selectedHw} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>Submissions</Text>
              <Pressable onPress={() => setSelectedHw(null)}>
                <Ionicons name="close" size={22} color={colors.foreground} />
              </Pressable>
            </View>
            <Text style={[styles.hwTitleInModal, { color: colors.mutedForeground }]}>{selectedHw?.title}</Text>
            {(selectedHw?.submissions.length ?? 0) === 0 ? (
              <Text style={[styles.noSub, { color: colors.mutedForeground }]}>No submissions yet.</Text>
            ) : (
              selectedHw?.submissions.map((sub) => (
                <View key={sub.studentId} style={[styles.subRow, { backgroundColor: colors.muted }]}>
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.subName, { color: colors.foreground }]}>{sub.studentName}</Text>
                    {sub.note ? <Text style={[styles.subNote, { color: colors.mutedForeground }]}>{sub.note}</Text> : null}
                  </View>
                  <Text style={[styles.subTime, { color: colors.mutedForeground }]}>
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        </View>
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
  hwCard: { borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  hwTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  subTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  subBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  hwTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  hwInstr: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18, marginBottom: 6 },
  hwDue: { fontSize: 12, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  subjectRow: { marginBottom: 4 },
  subjectChip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  subjectChipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  createBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 20 },
  createBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  hwTitleInModal: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 12 },
  noSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingVertical: 20 },
  subRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, padding: 12, marginBottom: 8 },
  subName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  subNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  subTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
