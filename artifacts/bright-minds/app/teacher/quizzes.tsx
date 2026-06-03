import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert, FlatList, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { Quiz, QuizQuestion, SUBJECTS, SUBJECT_COLORS } from "@/data/seedData";

function genId() { return Date.now().toString() + Math.random().toString(36).substr(2, 9); }

interface DraftQuestion {
  question: string; opt0: string; opt1: string; opt2: string; opt3: string;
  correct: number; explanation: string;
}
const emptyQ = (): DraftQuestion => ({ question: "", opt0: "", opt1: "", opt2: "", opt3: "", correct: 0, explanation: "" });

export default function TeacherQuizzesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { quizzes, addQuiz, removeQuiz } = useData();
  const teacher = user?.role === "teacher" ? user : null;

  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState<"meta" | "questions">("meta");
  const [quizTitle, setQuizTitle] = useState("");
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [duration, setDuration] = useState("20");
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQ()]);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const closeForm = () => { setShowForm(false); setStep("meta"); };

  const handlePublish = () => {
    if (!quizTitle.trim()) { Alert.alert("Missing title"); return; }
    const validQs = questions.filter((q) => q.question.trim() && q.opt0.trim() && q.opt1.trim());
    if (validQs.length < 1) { Alert.alert("Add at least 1 question"); return; }
    const qs: QuizQuestion[] = validQs.map((q) => ({
      id: genId(), question: q.question, options: [q.opt0, q.opt1, q.opt2, q.opt3].filter(Boolean),
      correctIndex: q.correct, explanation: q.explanation || "Great question!",
    }));
    const newQuiz: Quiz = {
      id: genId(), subject, title: quizTitle.trim(), questions: qs,
      durationSeconds: parseInt(duration) || 20,
      class: teacher?.class ?? "4S", createdBy: teacher?.id ?? "t1", publishedAt: new Date().toISOString(),
    };
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addQuiz(newQuiz);
    closeForm(); setQuizTitle(""); setSubject(SUBJECTS[0]); setDuration("20"); setQuestions([emptyQ()]);
    Alert.alert("Published! 🎉", `"${newQuiz.title}" is now live for students.`);
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const updateQ = (i: number, field: keyof DraftQuestion, val: string | number) => {
    setQuestions((prev) => prev.map((q, idx) => idx === i ? { ...q, [field]: val } : q));
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={quizzes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
        ListHeaderComponent={
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.foreground }]}>Quizzes 🎯</Text>
            <Pressable onPress={() => setShowForm(true)} style={[styles.addBtn, { backgroundColor: colors.purple }]}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addBtnText}>New</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const color = SUBJECT_COLORS[item.subject] ?? colors.primary;
          return (
            <Pressable onPress={() => setSelectedQuiz(item)}
              style={({ pressed }) => [styles.quizCard, { backgroundColor: colors.card, borderLeftColor: color }, pressed && { opacity: 0.8 }]}>
              <View style={styles.quizTop}>
                <View style={[styles.subTag, { backgroundColor: color + "22" }]}>
                  <Text style={[styles.subTagText, { color }]}>{item.subject}</Text>
                </View>
                <View style={styles.quizTopRight}>
                  <Text style={[styles.qCount, { color: colors.mutedForeground }]}>{item.questions.length} Qs</Text>
                  {deletingId === item.id ? (
                    <>
                      <Pressable onPress={() => setDeletingId(null)} style={[styles.trashBtn, { backgroundColor: colors.muted }]}>
                        <Ionicons name="close" size={14} color={colors.mutedForeground} />
                      </Pressable>
                      <Pressable onPress={() => { removeQuiz(item.id); setDeletingId(null); }} style={[styles.trashBtn, { backgroundColor: colors.destructive }]}>
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      </Pressable>
                    </>
                  ) : (
                    <Pressable onPress={(e) => { e.stopPropagation?.(); setDeletingId(item.id); }} style={[styles.trashBtn, { backgroundColor: colors.destructive + "18" }]}>
                      <Ionicons name="trash-outline" size={14} color={colors.destructive} />
                    </Pressable>
                  )}
                </View>
              </View>
              <Text style={[styles.quizTitle, { color: colors.foreground }]}>{item.title}</Text>
              <Text style={[styles.quizMeta, { color: colors.mutedForeground }]}>
                {item.durationSeconds}s per Q · {new Date(item.publishedAt).toLocaleDateString()}
              </Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="school-outline" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No quizzes yet. Create one!</Text>
          </View>
        }
      />

      {/* Quiz Detail Modal */}
      <Modal visible={!!selectedQuiz} animationType="slide" transparent onRequestClose={() => setSelectedQuiz(null)}>
        <Pressable style={styles.overlay} onPress={() => setSelectedQuiz(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Quiz Details</Text>
            {selectedQuiz && (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 450 }}>
                <View style={[styles.subTag, { backgroundColor: (SUBJECT_COLORS[selectedQuiz.subject] ?? colors.primary) + "22", alignSelf: "flex-start", marginBottom: 8 }]}>
                  <Text style={[styles.subTagText, { color: SUBJECT_COLORS[selectedQuiz.subject] ?? colors.primary }]}>{selectedQuiz.subject}</Text>
                </View>
                <Text style={[styles.modalTitle, { color: colors.foreground, fontSize: 18 }]}>{selectedQuiz.title}</Text>
                <Text style={[styles.quizMeta, { color: colors.mutedForeground, marginTop: 4, marginBottom: 16 }]}>
                  {selectedQuiz.questions.length} questions · {selectedQuiz.durationSeconds}s per question
                </Text>
                {selectedQuiz.questions.map((q, i) => (
                  <View key={q.id} style={[styles.qItem, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.qNum, { color: colors.mutedForeground }]}>Q{i + 1}</Text>
                    <Text style={[styles.qText, { color: colors.foreground }]}>{q.question}</Text>
                    {q.options.map((opt, oi) => (
                      <View key={oi} style={[styles.optItem, { backgroundColor: oi === q.correctIndex ? colors.success + "22" : "transparent" }]}>
                        <Text style={[styles.optLetter, { color: oi === q.correctIndex ? colors.success : colors.mutedForeground }]}>{["A","B","C","D"][oi]}.</Text>
                        <Text style={[styles.optText, { color: colors.foreground }]}>{opt}</Text>
                        {oi === q.correctIndex && <Ionicons name="checkmark-circle" size={14} color={colors.success} />}
                      </View>
                    ))}
                  </View>
                ))}
                {deletingId === selectedQuiz.id ? (
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <Pressable onPress={() => setDeletingId(null)} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.muted }]}>
                      <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                    </Pressable>
                    <Pressable onPress={() => { removeQuiz(selectedQuiz.id); setSelectedQuiz(null); setDeletingId(null); }} style={[styles.deleteBtn, { flex: 1, backgroundColor: colors.destructive }]}>
                      <Ionicons name="trash-outline" size={16} color="#fff" />
                      <Text style={styles.deleteBtnTxtW}>Confirm Delete</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable onPress={() => setDeletingId(selectedQuiz.id)} style={[styles.deleteBtn, { backgroundColor: colors.destructive }]}>
                    <Ionicons name="trash-outline" size={16} color="#fff" />
                    <Text style={styles.deleteBtnTxtW}>Delete Quiz</Text>
                  </Pressable>
                )}
              </ScrollView>
            )}
            <Pressable onPress={() => setSelectedQuiz(null)} style={[styles.cancelBtn, { backgroundColor: colors.muted, marginTop: 12 }]}>
              <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Create Modal */}
      <Modal visible={showForm} animationType="slide" transparent onRequestClose={closeForm}>
        <Pressable style={styles.overlay} onPress={closeForm}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>{step === "meta" ? "Quiz Details" : "Add Questions"}</Text>
            {step === "meta" ? (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>QUIZ TITLE</Text>
                <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="Enter quiz title" placeholderTextColor={colors.mutedForeground} value={quizTitle} onChangeText={setQuizTitle} />
                <Text style={[styles.label, { color: colors.mutedForeground }]}>SUBJECT</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {SUBJECTS.map((s) => (
                    <Pressable key={s} onPress={() => setSubject(s)} style={[styles.chip, { backgroundColor: subject === s ? SUBJECT_COLORS[s] ?? colors.primary : colors.muted }]}>
                      <Text style={[styles.chipText, { color: subject === s ? "#fff" : colors.mutedForeground }]}>{s}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
                <Text style={[styles.label, { color: colors.mutedForeground }]}>SECONDS PER QUESTION</Text>
                <TextInput style={[styles.input, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]} placeholder="e.g. 20" placeholderTextColor={colors.mutedForeground} value={duration} onChangeText={setDuration} keyboardType="numeric" />
                <Pressable onPress={() => setStep("questions")} style={[styles.nextBtn, { backgroundColor: colors.purple }]}>
                  <Text style={styles.nextBtnText}>Next: Add Questions</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </Pressable>
                <Pressable onPress={closeForm} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                </Pressable>
              </ScrollView>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
                {questions.map((q, i) => (
                  <View key={i} style={[styles.qBlock, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.qLabel, { color: colors.foreground }]}>Question {i + 1}</Text>
                    <TextInput style={[styles.input, { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border }]} placeholder="Enter question..." placeholderTextColor={colors.mutedForeground} value={q.question} onChangeText={(v) => updateQ(i, "question", v)} />
                    {(["opt0","opt1","opt2","opt3"] as const).map((key, oi) => (
                      <View key={key} style={styles.optRow}>
                        <Pressable onPress={() => updateQ(i, "correct", oi)} style={[styles.radioBtn, { borderColor: q.correct === oi ? colors.success : colors.border }]}>
                          {q.correct === oi && <View style={[styles.radioDot, { backgroundColor: colors.success }]} />}
                        </Pressable>
                        <TextInput style={[styles.optInput, { backgroundColor: colors.card, color: colors.foreground, borderColor: q.correct === oi ? colors.success : colors.border }]} placeholder={`Option ${["A","B","C","D"][oi]}`} placeholderTextColor={colors.mutedForeground} value={q[key]} onChangeText={(v) => updateQ(i, key, v)} />
                      </View>
                    ))}
                    <TextInput style={[styles.input, { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border, marginTop: 8 }]} placeholder="Explanation (optional)" placeholderTextColor={colors.mutedForeground} value={q.explanation} onChangeText={(v) => updateQ(i, "explanation", v)} />
                  </View>
                ))}
                <Pressable onPress={() => setQuestions((prev) => [...prev, emptyQ()])} style={[styles.addQBtn, { borderColor: colors.border }]}>
                  <Ionicons name="add" size={18} color={colors.primary} />
                  <Text style={[styles.addQText, { color: colors.primary }]}>Add Question</Text>
                </Pressable>
                <Pressable onPress={handlePublish} style={[styles.publishBtn, { backgroundColor: colors.success }]}>
                  <Text style={styles.publishBtnText}>Publish Quiz 🚀</Text>
                </Pressable>
                <Pressable onPress={closeForm} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_600SemiBold", fontSize: 14 }}>Cancel</Text>
                </Pressable>
              </ScrollView>
            )}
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
  quizCard: { borderRadius: 14, padding: 14, marginBottom: 12, borderLeftWidth: 4, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  quizTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  quizTopRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  subTag: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  subTagText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  qCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  trashBtn: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  quizTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  quizMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 14 },
  modalCard: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontFamily: "Inter_700Bold", marginBottom: 14 },
  label: { fontSize: 11, fontFamily: "Inter_700Bold", marginBottom: 6, marginTop: 12, letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, padding: 12, fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 4 },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  nextBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 14, marginTop: 16 },
  nextBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginTop: 10 },
  qBlock: { borderRadius: 14, padding: 14, marginBottom: 12 },
  qLabel: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 8 },
  optRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  radioBtn: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optInput: { flex: 1, borderRadius: 10, borderWidth: 1, padding: 10, fontSize: 13, fontFamily: "Inter_400Regular" },
  addQBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, borderWidth: 1.5, borderStyle: "dashed", paddingVertical: 12, marginBottom: 12 },
  addQText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  publishBtn: { borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 8 },
  publishBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  qItem: { borderRadius: 12, padding: 12, marginBottom: 10 },
  qNum: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  qText: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  optItem: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 3 },
  optLetter: { fontSize: 12, fontFamily: "Inter_700Bold", width: 18 },
  optText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  deleteBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, paddingVertical: 13, marginTop: 16 },
  deleteBtnTxtW: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
});
