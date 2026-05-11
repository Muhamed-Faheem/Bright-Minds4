import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { AILesson, SEED_AI_LESSONS } from "@/data/aiLessons";

const SUBJ: Record<string, { color: string; bg: string }> = {
  Mathematics: { color: "#6366F1", bg: "#EEF2FF" },
  Science:     { color: "#22C55E", bg: "#F0FDF4" },
  English:     { color: "#F59E0B", bg: "#FFFBEB" },
  GK:          { color: "#A855F7", bg: "#FAF5FF" },
};
const CHALLENGE_TYPE: Record<string, { color: string; bg: string; label: string }> = {
  maths:  { color: "#6366F1", bg: "#EEF2FF", label: "Maths" },
  word:   { color: "#F59E0B", bg: "#FFFBEB", label: "Word" },
  gk:     { color: "#A855F7", bg: "#FAF5FF", label: "GK" },
  riddle: { color: "#0EA5E9", bg: "#F0F9FF", label: "Riddle" },
  puzzle: { color: "#22C55E", bg: "#F0FDF4", label: "Puzzle" },
};
const DIFF_COLOR = { easy: "#22C55E", medium: "#F59E0B", hard: "#EF4444" };

export default function AILearnScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updatePoints } = useAuth();
  const { completedLessons, lessonStreak, addCompletedLesson, todayChallenges, completedChallengeIds, completeChallenge } = useData();

  const [activeTab, setActiveTab] = useState<"lessons" | "challenges">("lessons");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [selectedLesson, setSelectedLesson] = useState<AILesson | null>(null);
  const [lessonTab, setLessonTab] = useState<"learn" | "practice">("learn");
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [cAnswers, setCAnswers] = useState<Record<string, string>>({});
  const [cResults, setCResults] = useState<Record<string, "correct" | "wrong">>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});

  const isStudent = user?.role === "student";
  const pts = isStudent ? (user as any).points ?? 0 : 0;
  const todayLesson = SEED_AI_LESSONS[new Date().getDate() % SEED_AI_LESSONS.length];
  const filtered = subjectFilter === "All" ? SEED_AI_LESSONS : SEED_AI_LESSONS.filter((l) => l.subject === subjectFilter);
  const completedCount = completedLessons.length;
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 100);

  function openLesson(lesson: AILesson) {
    setSelectedLesson(lesson);
    setLessonTab("learn");
    setSelectedAnswer(null);
    setAnswerRevealed(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  function handleAnswer(idx: number) {
    if (answerRevealed) return;
    setSelectedAnswer(idx);
    setAnswerRevealed(true);
    Haptics.notificationAsync(idx === selectedLesson?.practiceQuestion.correctIndex
      ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  }

  function handleComplete() {
    if (!selectedLesson || completedLessons.includes(selectedLesson.id)) return;
    addCompletedLesson(selectedLesson.id, selectedLesson.xp);
    if (isStudent) updatePoints(pts + selectedLesson.xp);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSelectedLesson(null);
  }

  function checkChallenge(id: string, key: string, points: number) {
    if (completedChallengeIds.includes(id)) return;
    const ans = (cAnswers[id] ?? "").trim().toLowerCase();
    const ok = ans.includes(key.toLowerCase()) || key.toLowerCase().includes(ans);
    setCResults((p) => ({ ...p, [id]: ok ? "correct" : "wrong" }));
    if (ok) {
      completeChallenge(id);
      if (isStudent) updatePoints(pts + points);
    }
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  }

  function hoursUntilMidnight() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000);
  }

  const isCompleted = selectedLesson ? completedLessons.includes(selectedLesson.id) : false;

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[s.header, { paddingTop: insets.top + 12, backgroundColor: "#6366F1" }]}>
        <View>
          <Text style={s.headerTitle}>🧠 AI Learning Hub</Text>
          <Text style={s.headerSub}>Grade 4 · Personalised for you</Text>
        </View>
        <View style={s.badges}>
          <View style={[s.badge, { backgroundColor: "#EF4444" }]}><Text style={s.badgeTxt}>🔥 {lessonStreak}</Text></View>
          <View style={[s.badge, { backgroundColor: "#F59E0B" }]}><Text style={s.badgeTxt}>✨ {pts}</Text></View>
        </View>
      </View>

      {/* Tabs */}
      <View style={[s.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {(["lessons", "challenges"] as const).map((t) => (
          <Pressable key={t} onPress={() => setActiveTab(t)} style={[s.tab, activeTab === t && s.tabActive]}>
            <Ionicons name={t === "lessons" ? "book-outline" : "flash-outline"} size={15} color={activeTab === t ? "#6366F1" : colors.mutedForeground} />
            <Text style={[s.tabTxt, { color: activeTab === t ? "#6366F1" : colors.mutedForeground }]}>
              {t === "lessons" ? "AI Lessons" : "Brain Challenges"}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: botPt }}>
        {activeTab === "lessons" ? (
          <>
            {/* Featured */}
            <Pressable onPress={() => openLesson(todayLesson)} style={s.featured}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 8 }}>
                <View style={s.aiChip}><Text style={s.aiChipTxt}>✨ TODAY'S AI LESSON</Text></View>
                <View style={[s.xpPill, { backgroundColor: "#22C55E" }]}><Text style={s.xpTxt}>+{todayLesson.xp} XP</Text></View>
              </View>
              <Text style={s.featEmoji}>{todayLesson.emoji}</Text>
              <Text style={s.featSubject}>{todayLesson.subject}</Text>
              <Text style={s.featTitle}>{todayLesson.title}</Text>
              <Text style={s.featSub}>{todayLesson.subtitle}</Text>
              <View style={s.featMeta}>
                <Text style={s.featMetaTxt}>⏱ {todayLesson.estimatedMinutes} min</Text>
                <Text style={[s.featMetaTxt, { color: DIFF_COLOR[todayLesson.difficulty] }]}>{todayLesson.difficulty}</Text>
                {completedLessons.includes(todayLesson.id) && <Text style={[s.featMetaTxt, { color: "#22C55E" }]}>✅ Done!</Text>}
              </View>
              {!completedLessons.includes(todayLesson.id) && (
                <View style={s.startBtn}><Text style={s.startBtnTxt}>Start Today's Lesson  →</Text></View>
              )}
            </Pressable>

            {/* Progress */}
            <View style={[s.progCard, { backgroundColor: colors.card }]}>
              <View style={s.progRow}>
                <Text style={[s.progLabel, { color: colors.foreground }]}>📚 Your Progress</Text>
                <Text style={{ color: "#6366F1", fontFamily: "Inter_700Bold", fontSize: 13 }}>{completedCount}/{SEED_AI_LESSONS.length}</Text>
              </View>
              <View style={[s.progBg, { backgroundColor: colors.muted }]}>
                <View style={[s.progFill, { width: `${Math.round((completedCount / SEED_AI_LESSONS.length) * 100)}%` as any }]} />
              </View>
              <Text style={[s.progSub, { color: colors.mutedForeground }]}>
                {completedCount === 0 ? "🚀 Start your first lesson!" : completedCount < 5 ? "💪 Great start, keep going!" : completedCount < 10 ? "🔥 You're on fire!" : "🏆 Grade 4 champion!"}
              </Text>
            </View>

            {/* Subject Filter */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingVertical: 12 }}>
              {["All", "Mathematics", "Science", "English", "GK"].map((sub) => (
                <Pressable key={sub} onPress={() => setSubjectFilter(sub)}
                  style={[s.chip, { backgroundColor: subjectFilter === sub ? "#6366F1" : colors.card, borderColor: subjectFilter === sub ? "#6366F1" : colors.border }]}>
                  <Text style={[s.chipTxt, { color: subjectFilter === sub ? "#fff" : colors.foreground }]}>
                    {sub === "All" ? "All" : sub === "Mathematics" ? "🔢 Math" : sub === "Science" ? "🔬 Science" : sub === "English" ? "📖 English" : "🌍 GK"}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Lesson Cards */}
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {filtered.map((lesson) => {
                const cfg = SUBJ[lesson.subject] ?? { color: "#6366F1", bg: "#EEF2FF" };
                const done = completedLessons.includes(lesson.id);
                return (
                  <Pressable key={lesson.id} onPress={() => openLesson(lesson)}
                    style={[s.lessonCard, { backgroundColor: colors.card, borderColor: done ? "#22C55E" : colors.border, borderWidth: done ? 1.5 : 1 }]}>
                    <View style={[s.lessonEmoji, { backgroundColor: cfg.bg }]}>
                      <Text style={{ fontSize: 26 }}>{lesson.emoji}</Text>
                      {done && <View style={s.doneBadge}><Ionicons name="checkmark-circle" size={16} color="#22C55E" /></View>}
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", gap: 6, marginBottom: 4 }}>
                        <View style={[s.subTag, { backgroundColor: cfg.bg }]}><Text style={[s.subTagTxt, { color: cfg.color }]}>{lesson.subject === "Mathematics" ? "Math" : lesson.subject}</Text></View>
                        <Text style={[s.diffTxt, { color: DIFF_COLOR[lesson.difficulty] }]}>{lesson.difficulty}</Text>
                      </View>
                      <Text style={[s.lessonTitle, { color: colors.foreground }]} numberOfLines={2}>{lesson.title}</Text>
                      <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                        <Text style={[s.metaTxt, { color: colors.mutedForeground }]}>⏱ {lesson.estimatedMinutes}m</Text>
                        <Text style={[s.metaTxt, { color: "#6366F1", fontFamily: "Inter_700Bold" }]}>+{lesson.xp} XP</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : (
          <View style={{ padding: 16 }}>
            {/* Header */}
            <View style={[s.challengeHdr, { backgroundColor: "#F59E0B" }]}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={s.challengeHdrTitle}>⚡ Today's Challenges</Text>
                <View style={{ backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" }}>
                    {completedChallengeIds.filter((id) => todayChallenges.some((c) => c.id === id)).length}/{todayChallenges.length} done
                  </Text>
                </View>
              </View>
              <Text style={s.challengeHdrSub}>Fresh challenges every day • Resets in {hoursUntilMidnight()}h</Text>
            </View>

            {/* Challenge Cards */}
            {todayChallenges.map((ch, idx) => {
              const res = cResults[ch.id];
              const alreadyDone = completedChallengeIds.includes(ch.id);
              const cfg = CHALLENGE_TYPE[ch.type] ?? CHALLENGE_TYPE.maths;
              return (
                <View key={ch.id} style={[s.challengeCard, { backgroundColor: colors.card, borderColor: alreadyDone ? "#22C55E" : colors.border, borderWidth: alreadyDone ? 1.5 : 1 }]}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
                    <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                      <View style={[s.subTag, { backgroundColor: cfg.bg }]}><Text style={[s.subTagTxt, { color: cfg.color }]}>{cfg.label}</Text></View>
                      <Text style={{ color: colors.mutedForeground, fontSize: 11, fontFamily: "Inter_500Medium" }}>#{idx + 1}</Text>
                    </View>
                    <Text style={{ color: "#F59E0B", fontSize: 12, fontFamily: "Inter_700Bold" }}>+{ch.points} XP</Text>
                  </View>
                  <Text style={[s.challengeQ, { color: colors.foreground }]}>{ch.content}</Text>
                  {hints[ch.id] && (
                    <View style={[s.hintBox, { backgroundColor: "#FEF3C7" }]}><Text style={{ fontSize: 13, color: "#92400E" }}>💡 {ch.hint}</Text></View>
                  )}
                  {alreadyDone ? (
                    <View style={[s.resultBox, { backgroundColor: "#F0FDF4" }]}>
                      <Text style={{ color: "#16A34A", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>✅ Completed! +{ch.points} XP earned</Text>
                    </View>
                  ) : res ? (
                    <View style={[s.resultBox, { backgroundColor: res === "correct" ? "#F0FDF4" : "#FEF2F2" }]}>
                      <Text style={{ color: res === "correct" ? "#16A34A" : "#DC2626", fontFamily: "Inter_600SemiBold", fontSize: 14 }}>
                        {res === "correct" ? `✅ Correct! +${ch.points} XP earned` : "❌ Not quite — try a different word!"}
                      </Text>
                    </View>
                  ) : (
                    <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                      <TextInput style={[s.ansInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
                        placeholder="Type your answer..." placeholderTextColor={colors.mutedForeground}
                        value={cAnswers[ch.id] ?? ""} onChangeText={(t) => setCAnswers((p) => ({ ...p, [ch.id]: t }))}
                        returnKeyType="done" onSubmitEditing={() => checkChallenge(ch.id, ch.checkAnswer, ch.points)} />
                      <Pressable onPress={() => checkChallenge(ch.id, ch.checkAnswer, ch.points)} style={s.checkBtn}>
                        <Text style={s.checkBtnTxt}>Check</Text>
                      </Pressable>
                    </View>
                  )}
                  {!res && !alreadyDone && !hints[ch.id] && (
                    <Pressable onPress={() => setHints((p) => ({ ...p, [ch.id]: true }))} style={{ marginTop: 8 }}>
                      <Text style={{ color: colors.mutedForeground, fontSize: 12 }}>Show hint →</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}

            {/* All Done Banner */}
            {todayChallenges.every((c) => completedChallengeIds.includes(c.id)) && (
              <View style={{ backgroundColor: "#F0FDF4", borderRadius: 16, padding: 20, alignItems: "center", marginTop: 8, borderWidth: 1.5, borderColor: "#22C55E" }}>
                <Text style={{ fontSize: 36, marginBottom: 8 }}>🏆</Text>
                <Text style={{ color: "#16A34A", fontFamily: "Inter_700Bold", fontSize: 16, marginBottom: 4 }}>All done for today!</Text>
                <Text style={{ color: "#166534", fontFamily: "Inter_500Medium", fontSize: 13, textAlign: "center" }}>
                  Amazing work! Come back in {hoursUntilMidnight()}h for 3 brand-new challenges.
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Lesson Detail Modal */}
      {selectedLesson && (
        <Modal visible animationType="slide" onRequestClose={() => setSelectedLesson(null)}>
          <View style={[s.modal, { backgroundColor: colors.background }]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
              {/* Hero */}
              <View style={[s.modalHero, { backgroundColor: SUBJ[selectedLesson.subject]?.color ?? "#6366F1", paddingTop: insets.top + 16 }]}>
                <Text style={s.modalEmoji}>{selectedLesson.emoji}</Text>
                <Text style={s.modalSubject}>{selectedLesson.subject}</Text>
                <Text style={s.modalTitle}>{selectedLesson.title}</Text>
                <Text style={s.modalSub}>{selectedLesson.subtitle}</Text>
                <View style={{ flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                  <Text style={s.pill}>⏱ {selectedLesson.estimatedMinutes} min</Text>
                  <Text style={[s.pill, { backgroundColor: "rgba(255,255,255,0.2)" }]}>{selectedLesson.difficulty}</Text>
                  <Text style={[s.pill, { backgroundColor: "rgba(34,197,94,0.3)" }]}>+{selectedLesson.xp} XP</Text>
                </View>
              </View>

              {/* Learn/Practice Tabs */}
              <View style={[s.lessonTabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                {(["learn", "practice"] as const).map((t) => (
                  <Pressable key={t} onPress={() => setLessonTab(t)}
                    style={[s.lessonTab, lessonTab === t && { borderBottomWidth: 2.5, borderBottomColor: SUBJ[selectedLesson.subject]?.color ?? "#6366F1" }]}>
                    <Text style={[s.lessonTabTxt, { color: lessonTab === t ? (SUBJ[selectedLesson.subject]?.color ?? "#6366F1") : colors.mutedForeground }]}>
                      {t === "learn" ? "📖 Learn" : "🧩 Practice"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ padding: 20 }}>
                {lessonTab === "learn" ? (
                  <>
                    {selectedLesson.content.map((sec, i) => (
                      <View key={i} style={[s.secCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        {sec.title && <Text style={[s.secTitle, { color: colors.foreground }]}>{sec.title}</Text>}
                        <Text style={[s.secContent, { color: colors.mutedForeground }]}>{sec.content}</Text>
                      </View>
                    ))}
                    <View style={s.funFact}>
                      <Text style={s.funFactLabel}>🌟 Fun Fact!</Text>
                      <Text style={s.funFactTxt}>{selectedLesson.funFact}</Text>
                    </View>
                    <Pressable onPress={() => setLessonTab("practice")}
                      style={[s.nextBtn, { backgroundColor: SUBJ[selectedLesson.subject]?.color ?? "#6366F1" }]}>
                      <Text style={s.nextBtnTxt}>Try the Practice Question  →</Text>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <View style={[s.secCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                      <Text style={[s.secTitle, { color: colors.foreground }]}>🧩 Practice Question</Text>
                      <Text style={[s.practiceQ, { color: colors.foreground }]}>{selectedLesson.practiceQuestion.question}</Text>
                    </View>
                    {selectedLesson.practiceQuestion.options.map((opt, idx) => {
                      const isCorrect = idx === selectedLesson.practiceQuestion.correctIndex;
                      const isSelected = selectedAnswer === idx;
                      let bg = colors.card, border = colors.border, tc = colors.foreground;
                      if (answerRevealed) {
                        if (isCorrect) { bg = "#F0FDF4"; border = "#22C55E"; tc = "#16A34A"; }
                        else if (isSelected) { bg = "#FEF2F2"; border = "#EF4444"; tc = "#DC2626"; }
                      } else if (isSelected) { bg = "#EEF2FF"; border = "#6366F1"; tc = "#6366F1"; }
                      return (
                        <Pressable key={idx} onPress={() => handleAnswer(idx)}
                          style={[s.option, { backgroundColor: bg, borderColor: border }]}>
                          <View style={[s.optLetter, { backgroundColor: answerRevealed && isCorrect ? "#22C55E" : "#6366F1" }]}>
                            <Text style={{ color: "#fff", fontFamily: "Inter_700Bold", fontSize: 13 }}>{String.fromCharCode(65 + idx)}</Text>
                          </View>
                          <Text style={[s.optTxt, { color: tc }]}>{opt}</Text>
                          {answerRevealed && isCorrect && <Ionicons name="checkmark-circle" size={20} color="#22C55E" />}
                          {answerRevealed && isSelected && !isCorrect && <Ionicons name="close-circle" size={20} color="#EF4444" />}
                        </Pressable>
                      );
                    })}
                    {answerRevealed && (
                      <View style={s.explanation}>
                        <Text style={s.explainLabel}>💡 Explanation</Text>
                        <Text style={s.explainTxt}>{selectedLesson.practiceQuestion.explanation}</Text>
                      </View>
                    )}
                  </>
                )}
              </View>
            </ScrollView>

            {/* Fixed Bottom Bar — always accessible on iPhone/Android */}
            <View style={[s.modalBottom, { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + 16 }]}>
              <Pressable onPress={() => setSelectedLesson(null)} style={s.backBtn}>
                <Text style={[s.backBtnTxt, { color: colors.mutedForeground }]}>← Back</Text>
              </Pressable>
              {isCompleted ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Ionicons name="checkmark-circle" size={18} color="#22C55E" />
                  <Text style={{ color: "#22C55E", fontFamily: "Inter_700Bold", fontSize: 14 }}>Completed!</Text>
                </View>
              ) : (
                <Pressable onPress={handleComplete}
                  style={[s.completeBtn, { backgroundColor: SUBJ[selectedLesson.subject]?.color ?? "#6366F1" }]}>
                  <Ionicons name="trophy-outline" size={16} color="#fff" />
                  <Text style={s.completeBtnTxt}>Complete +{selectedLesson.xp} XP</Text>
                </Pressable>
              )}
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headerTitle: { fontSize: 21, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontFamily: "Inter_500Medium", marginTop: 2 },
  badges: { flexDirection: "row", gap: 8 },
  badge: { borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  badgeTxt: { color: "#fff", fontFamily: "Inter_700Bold", fontSize: 12 },
  tabBar: { flexDirection: "row", borderBottomWidth: 1 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 13 },
  tabActive: { borderBottomWidth: 2.5, borderBottomColor: "#6366F1" },
  tabTxt: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  featured: { margin: 16, borderRadius: 20, backgroundColor: "#4F46E5", padding: 20 },
  aiChip: { backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  aiChipTxt: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.6 },
  xpPill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  xpTxt: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" },
  featEmoji: { fontSize: 52, marginBottom: 10 },
  featSubject: { color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1, marginBottom: 4 },
  featTitle: { color: "#fff", fontSize: 21, fontFamily: "Inter_700Bold", marginBottom: 5 },
  featSub: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  featMeta: { flexDirection: "row", gap: 14, marginBottom: 14 },
  featMetaTxt: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_500Medium" },
  startBtn: { backgroundColor: "#fff", borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  startBtnTxt: { color: "#4F46E5", fontSize: 14, fontFamily: "Inter_700Bold" },
  progCard: { marginHorizontal: 16, marginBottom: 4, borderRadius: 16, padding: 16 },
  progRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  progLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  progBg: { height: 7, borderRadius: 4, marginBottom: 8 },
  progFill: { height: 7, borderRadius: 4, backgroundColor: "#6366F1" },
  progSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  chip: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  chipTxt: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  lessonCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, padding: 14 },
  lessonEmoji: { width: 54, height: 54, borderRadius: 14, alignItems: "center", justifyContent: "center", position: "relative" },
  doneBadge: { position: "absolute", top: -4, right: -4, backgroundColor: "#fff", borderRadius: 9 },
  subTag: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  subTagTxt: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  diffTxt: { fontSize: 11, fontFamily: "Inter_500Medium" },
  lessonTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  metaTxt: { fontSize: 12, fontFamily: "Inter_400Regular" },
  challengeHdr: { borderRadius: 16, padding: 18, marginBottom: 14 },
  challengeHdrTitle: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 4 },
  challengeHdrSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontFamily: "Inter_400Regular" },
  challengeCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 12 },
  challengeQ: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 10 },
  hintBox: { borderRadius: 10, padding: 10, marginBottom: 8 },
  ansInput: { flex: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular", borderWidth: 1 },
  checkBtn: { backgroundColor: "#6366F1", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11, justifyContent: "center" },
  checkBtnTxt: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  resultBox: { borderRadius: 10, padding: 12, marginTop: 6 },
  // Modal
  modal: { flex: 1 },
  modalHero: { padding: 20, paddingBottom: 24 },
  modalEmoji: { fontSize: 52, marginBottom: 10 },
  modalSubject: { color: "rgba(255,255,255,0.75)", fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1.2, marginBottom: 4 },
  modalTitle: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 4 },
  modalSub: { color: "rgba(255,255,255,0.85)", fontSize: 13, fontFamily: "Inter_400Regular" },
  pill: { backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  lessonTabBar: { flexDirection: "row", borderBottomWidth: 1 },
  lessonTab: { flex: 1, paddingVertical: 13, alignItems: "center" },
  lessonTabTxt: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  secCard: { borderRadius: 16, padding: 16, borderWidth: 1, marginBottom: 12 },
  secTitle: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 8 },
  secContent: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  funFact: { borderRadius: 16, padding: 18, marginBottom: 16, backgroundColor: "#FEF3C7" },
  funFactLabel: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#92400E", marginBottom: 8 },
  funFactTxt: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#78350F", lineHeight: 22 },
  nextBtn: { borderRadius: 16, paddingVertical: 15, alignItems: "center" },
  nextBtnTxt: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  practiceQ: { fontSize: 15, fontFamily: "Inter_600SemiBold", lineHeight: 23 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14, borderWidth: 1.5, marginBottom: 10 },
  optLetter: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  optTxt: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  explanation: { borderRadius: 16, padding: 16, marginTop: 8, backgroundColor: "#EEF2FF" },
  explainLabel: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#4338CA", marginBottom: 8 },
  explainTxt: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#3730A3", lineHeight: 22 },
  modalBottom: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1 },
  backBtn: { paddingVertical: 12, paddingRight: 16 },
  backBtnTxt: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  completeBtn: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18 },
  completeBtnTxt: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
});
