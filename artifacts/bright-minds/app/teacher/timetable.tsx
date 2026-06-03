import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Alert, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { DAYS, SUBJECT_COLORS, SUBJECTS, TimetableEntry } from "@/data/seedData";

const SUBJECT_CHIP_COLORS = [
  "#6366F1", "#22C55E", "#0EA5E9", "#F59E0B", "#A855F7",
  "#EF4444", "#EC4899", "#14B8A6", "#F97316", "#84CC16",
];

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

export default function TeacherTimetableScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { timetable, updateTimetable, customSubjects, addCustomSubject } = useData();

  const [activeDay, setActiveDay] = useState(DAYS[0]);
  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState<TimetableEntry | null>(null);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [time, setTime] = useState("");
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");
  const teacherRef = useRef<TextInput>(null);
  const roomRef = useRef<TextInput>(null);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customSubjectInput, setCustomSubjectInput] = useState("");
  const customSubjectRef = useRef<TextInput>(null);

  const allSubjects = [...SUBJECTS, ...customSubjects];

  const getSubjectColor = (s: string) => {
    if (SUBJECT_COLORS[s]) return SUBJECT_COLORS[s];
    const idx = customSubjects.indexOf(s);
    return SUBJECT_CHIP_COLORS[idx % SUBJECT_CHIP_COLORS.length];
  };

  const confirmCustomSubject = () => {
    const val = customSubjectInput.trim();
    if (!val) { setShowCustomInput(false); return; }
    addCustomSubject(val);
    setSubject(val);
    setCustomSubjectInput("");
    setShowCustomInput(false);
    Keyboard.dismiss();
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);
  const dayEntries = timetable.filter((t) => t.day === activeDay).sort((a, b) => a.time.localeCompare(b.time));

  const openAdd = () => {
    setEditEntry(null); setSubject(allSubjects[0] ?? SUBJECTS[0]); setTime(""); setTeacher(""); setRoom("");
    setShowCustomInput(false); setCustomSubjectInput("");
    setShowForm(true);
  };

  const openEdit = (entry: TimetableEntry) => {
    setEditEntry(entry); setSubject(entry.subject); setTime(entry.time); setTeacher(entry.teacher); setRoom(entry.room);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!time.trim() || !teacher.trim() || !room.trim()) { Alert.alert("Missing Info", "Please fill in all fields."); return; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (editEntry) {
      updateTimetable(timetable.map((t) => t.id === editEntry.id ? { ...t, subject, time: time.trim(), teacher: teacher.trim(), room: room.trim(), color: getSubjectColor(subject) } : t));
    } else {
      const newEntry: TimetableEntry = { id: genId(), day: activeDay, subject, time: time.trim(), teacher: teacher.trim(), room: room.trim(), color: getSubjectColor(subject) };
      updateTimetable([...timetable, newEntry]);
    }
    setShowForm(false); setTime(""); setTeacher(""); setRoom("");
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>Timetable 🗓</Text>
          <Pressable onPress={openAdd} style={[styles.addBtn, { backgroundColor: colors.sky }]}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>Add Class</Text>
          </Pressable>
        </View>

        {/* Day Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }} style={{ marginBottom: 16 }}>
          {DAYS.map((day) => (
            <Pressable key={day} onPress={() => setActiveDay(day)}
              style={[styles.dayTab, { backgroundColor: activeDay === day ? colors.sky : colors.card, borderColor: activeDay === day ? colors.sky : colors.border }]}>
              <Text style={[styles.dayTabText, { color: activeDay === day ? "#fff" : colors.foreground }]}>{day.slice(0, 3)}</Text>
              <Text style={[styles.dayCount, { color: activeDay === day ? "rgba(255,255,255,0.8)" : colors.mutedForeground }]}>
                {timetable.filter((t) => t.day === day).length}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Entries */}
        <View style={{ paddingHorizontal: 16 }}>
          {dayEntries.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="time-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No classes on {activeDay}</Text>
            </View>
          ) : (
            dayEntries.map((entry) => (
              <View key={entry.id} style={[styles.entryCard, { backgroundColor: colors.card, borderLeftColor: entry.color }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.entrySubject, { color: colors.foreground }]}>{entry.subject}</Text>
                  <Text style={[styles.entryMeta, { color: colors.mutedForeground }]}>{entry.time} · {entry.teacher} · {entry.room}</Text>
                </View>
                <Pressable onPress={() => openEdit(entry)} style={[styles.iconBtn, { backgroundColor: colors.sky + "22" }]}>
                  <Ionicons name="create-outline" size={15} color={colors.sky} />
                </Pressable>
                {deletingId === entry.id ? (
                  <>
                    <Pressable onPress={() => setDeletingId(null)} style={[styles.iconBtn, { backgroundColor: colors.muted }]}>
                      <Ionicons name="close" size={15} color={colors.mutedForeground} />
                    </Pressable>
                    <Pressable onPress={() => { updateTimetable(timetable.filter((t) => t.id !== entry.id)); setDeletingId(null); }} style={[styles.iconBtn, { backgroundColor: colors.destructive }]}>
                      <Ionicons name="checkmark" size={15} color="#fff" />
                    </Pressable>
                  </>
                ) : (
                  <Pressable onPress={() => setDeletingId(entry.id)} style={[styles.iconBtn, { backgroundColor: colors.destructive + "18" }]}>
                    <Ionicons name="trash-outline" size={15} color={colors.destructive} />
                  </Pressable>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={() => setShowForm(false)}>
        <Pressable style={styles.overlay} onPress={() => setShowForm(false)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{editEntry ? "Edit Class" : `Add Class — ${activeDay}`}</Text>

            <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
              {allSubjects.map((s) => (
                <Pressable key={s} onPress={() => { setSubject(s); setShowCustomInput(false); }}
                  style={[styles.chip, { backgroundColor: subject === s ? getSubjectColor(s) : colors.muted }]}>
                  <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => { setShowCustomInput(true); setTimeout(() => customSubjectRef.current?.focus(), 100); }}
                style={[styles.chip, { backgroundColor: showCustomInput ? colors.primary : colors.muted, borderWidth: 1.5, borderColor: colors.primary, borderStyle: "dashed" }]}
              >
                <Ionicons name="add" size={13} color={showCustomInput ? "#fff" : colors.primary} />
                <Text style={[styles.chipText, { color: showCustomInput ? "#fff" : colors.primary }]}>New</Text>
              </Pressable>
            </ScrollView>

            {showCustomInput && (
              <View style={[styles.customInputRow, { backgroundColor: colors.muted, borderColor: colors.primary }]}>
                <TextInput
                  ref={customSubjectRef}
                  style={[styles.customInput, { color: colors.foreground }]}
                  placeholder="e.g. Drama, Music, Swimming…"
                  placeholderTextColor={colors.mutedForeground}
                  value={customSubjectInput}
                  onChangeText={setCustomSubjectInput}
                  autoCapitalize="words"
                  returnKeyType="done"
                  onSubmitEditing={confirmCustomSubject}
                />
                <Pressable onPress={confirmCustomSubject} style={[styles.customAddBtn, { backgroundColor: colors.primary }]}>
                  <Text style={styles.customAddBtnText}>Add</Text>
                </Pressable>
                <Pressable onPress={() => { setShowCustomInput(false); setCustomSubjectInput(""); Keyboard.dismiss(); }} style={styles.customCancelBtn}>
                  <Ionicons name="close" size={16} color={colors.mutedForeground} />
                </Pressable>
              </View>
            )}

            <Text style={[styles.label, { color: colors.mutedForeground }]}>TIME (e.g. 8:00 - 8:45)</Text>
            <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="8:00 - 8:45" placeholderTextColor={colors.mutedForeground} value={time} onChangeText={setTime} returnKeyType="next" onSubmitEditing={() => teacherRef.current?.focus()} />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>TEACHER NAME</Text>
            <TextInput ref={teacherRef} style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Mr./Ms. Name" placeholderTextColor={colors.mutedForeground} value={teacher} onChangeText={setTeacher} returnKeyType="next" onSubmitEditing={() => roomRef.current?.focus()} />

            <Text style={[styles.label, { color: colors.mutedForeground }]}>ROOM</Text>
            <TextInput ref={roomRef} style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Room 101" placeholderTextColor={colors.mutedForeground} value={room} onChangeText={setRoom} returnKeyType="done" onSubmitEditing={Keyboard.dismiss} />

            <Pressable onPress={handleSave} style={[styles.createBtn, { backgroundColor: colors.sky }]}>
              <Text style={styles.createBtnText}>{editEntry ? "Save Changes" : "Add to Timetable"}</Text>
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
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, marginBottom: 16 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  addBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  addBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  dayTab: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1.5, flexDirection: "row", alignItems: "center", gap: 6 },
  dayTabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  dayCount: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  emptyCard: { borderRadius: 16, padding: 28, alignItems: "center", gap: 8, borderWidth: 1.5, borderStyle: "dashed" },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  entryCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, padding: 14, marginBottom: 10, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1, gap: 8 },
  entrySubject: { fontSize: 15, fontFamily: "Inter_700Bold" },
  entryMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  iconBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 4 },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular" },
  createBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 20 },
  createBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  customInputRow: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1.5, paddingHorizontal: 10, paddingVertical: 6, marginTop: 8, gap: 6 },
  customInput: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular", paddingVertical: 4 },
  customAddBtn: { borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7 },
  customAddBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  customCancelBtn: { padding: 4 },
});
