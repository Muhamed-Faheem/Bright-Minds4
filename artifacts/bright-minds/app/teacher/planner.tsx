import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { DAYS, WeeklyPlan } from "@/data/seedData";

function genId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const DAY_COLORS = ["#6366F1", "#0EA5E9", "#22C55E", "#F59E0B", "#EC4899"];

export default function PlannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { weeklyPlans, addWeeklyPlan } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [showForm, setShowForm] = useState(false);
  const [activeDay, setActiveDay] = useState(DAYS[0]);
  const [topic, setTopic] = useState("");
  const [objectives, setObjectives] = useState("");
  const [reminders, setReminders] = useState("");
  const [planDay, setPlanDay] = useState(DAYS[0]);
  const objectivesRef = useRef<TextInput>(null);
  const remindersRef = useRef<TextInput>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const dayPlans = weeklyPlans.filter(
    (p) => p.day === activeDay && (p.teacherId === teacher?.id || p.class === teacher?.class)
  );

  const handleCreate = () => {
    if (!topic.trim()) { Alert.alert("Missing topic"); return; }
    const newPlan: WeeklyPlan = {
      id: genId(),
      day: planDay,
      topic: topic.trim(),
      objectives: objectives.trim(),
      reminders: reminders.trim(),
      class: teacher?.class ?? "4A",
      teacherId: teacher?.id ?? "t1",
    };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addWeeklyPlan(newPlan);
    setShowForm(false);
    setTopic(""); setObjectives(""); setReminders("");
    setActiveDay(planDay);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Weekly Planner 📋</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Class {teacher?.class ?? "4A"}</Text>
          </View>
          <Pressable
            onPress={() => setShowForm(true)}
            style={[styles.addBtn, { backgroundColor: colors.orange }]}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>Add Plan</Text>
          </Pressable>
        </View>

        {/* Day Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {DAYS.map((day, i) => (
            <Pressable
              key={day}
              onPress={() => setActiveDay(day)}
              style={[
                styles.dayTab,
                {
                  backgroundColor: activeDay === day ? DAY_COLORS[i] : colors.card,
                  borderColor: activeDay === day ? DAY_COLORS[i] : colors.border,
                },
              ]}
            >
              <Text style={[styles.dayTabText, { color: activeDay === day ? "#fff" : colors.foreground }]}>
                {day.slice(0, 3)}
              </Text>
              {weeklyPlans.filter((p) => p.day === day).length > 0 && (
                <View style={[styles.dot, { backgroundColor: activeDay === day ? "#fff" : DAY_COLORS[i] }]} />
              )}
            </Pressable>
          ))}
        </ScrollView>

        {/* Plans for selected day */}
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          {dayPlans.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="calendar-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No plan for {activeDay}</Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Tap "Add Plan" to add a lesson plan</Text>
            </View>
          ) : (
            dayPlans.map((plan, i) => (
              <View key={plan.id} style={[styles.planCard, { backgroundColor: colors.card, borderTopColor: DAY_COLORS[DAYS.indexOf(activeDay)] ?? colors.primary }]}>
                <View style={styles.planHeader}>
                  <View style={[styles.dayPill, { backgroundColor: (DAY_COLORS[DAYS.indexOf(activeDay)] ?? colors.primary) + "22" }]}>
                    <Text style={[styles.dayPillText, { color: DAY_COLORS[DAYS.indexOf(activeDay)] ?? colors.primary }]}>{plan.day}</Text>
                  </View>
                  <Text style={[styles.planClass, { color: colors.mutedForeground }]}>Class {plan.class}</Text>
                </View>
                <Text style={[styles.planTopic, { color: colors.foreground }]}>{plan.topic}</Text>
                {plan.objectives ? (
                  <View style={styles.planSection}>
                    <Ionicons name="checkmark-circle-outline" size={14} color={colors.success} />
                    <Text style={[styles.planSectionTitle, { color: colors.success }]}>Objectives</Text>
                    <Text style={[styles.planContent, { color: colors.foreground }]}>{plan.objectives}</Text>
                  </View>
                ) : null}
                {plan.reminders ? (
                  <View style={styles.planSection}>
                    <Ionicons name="notifications-outline" size={14} color={colors.warning} />
                    <Text style={[styles.planSectionTitle, { color: colors.warning }]}>Reminders</Text>
                    <Text style={[styles.planContent, { color: colors.foreground }]}>{plan.reminders}</Text>
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Create Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowForm(false)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Add Lesson Plan</Text>

            <Text style={[styles.label, { color: colors.mutedForeground }]}>DAY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {DAYS.map((d, i) => (
                <Pressable
                  key={d}
                  onPress={() => setPlanDay(d)}
                  style={[styles.chip, { backgroundColor: planDay === d ? DAY_COLORS[i] : colors.muted }]}
                >
                  <Text style={[styles.chipText, { color: planDay === d ? "#fff" : colors.mutedForeground }]}>{d}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={[styles.label, { color: colors.mutedForeground }]}>LESSON TOPIC</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="What will you teach?"
              placeholderTextColor={colors.mutedForeground}
              value={topic}
              onChangeText={setTopic}
              returnKeyType="next"
              onSubmitEditing={() => objectivesRef.current?.focus()}
            />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>LEARNING OBJECTIVES</Text>
            <TextInput
              ref={objectivesRef}
              style={[styles.input, styles.multiline, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="What should students learn?"
              placeholderTextColor={colors.mutedForeground}
              value={objectives}
              onChangeText={setObjectives}
              multiline
              numberOfLines={3}
              blurOnSubmit={false}
            />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>REMINDERS</Text>
            <TextInput
              ref={remindersRef}
              style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              placeholder="Any reminders or notes?"
              placeholderTextColor={colors.mutedForeground}
              value={reminders}
              onChangeText={setReminders}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

            <Pressable onPress={handleCreate} style={[styles.createBtn, { backgroundColor: colors.orange }]}>
              <Text style={styles.createBtnText}>Save Plan</Text>
            </Pressable>
            <Pressable onPress={() => setShowForm(false)} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  dayScroll: { marginBottom: 4 },
  dayTab: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1.5, flexDirection: "row", alignItems: "center", gap: 4 },
  dayTabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  emptyCard: { borderRadius: 16, padding: 28, alignItems: "center", gap: 8, borderWidth: 1.5, borderStyle: "dashed" },
  emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  planCard: { borderRadius: 14, padding: 16, marginBottom: 12, borderTopWidth: 3, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  planHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  dayPill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  dayPillText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  planClass: { fontSize: 12, fontFamily: "Inter_400Regular" },
  planTopic: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 10 },
  planSection: { flexDirection: "row", alignItems: "flex-start", flexWrap: "wrap", gap: 4, marginBottom: 6 },
  planSectionTitle: { fontSize: 12, fontFamily: "Inter_700Bold" },
  planContent: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 4 },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  createBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 20 },
  createBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
});
