import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";

const TIMER_PER_QUESTION = 20;

export default function QuizScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const { quizzes } = useData();
  const { user, updatePoints } = useAuth();

  const quiz = quizzes.find((q) => q.id === subject);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_PER_QUESTION);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressAnim = useRef(new Animated.Value(1)).current;

  const question = quiz?.questions[currentIdx];

  useEffect(() => {
    if (answered || finished) return;
    setTimeLeft(TIMER_PER_QUESTION);
    progressAnim.setValue(1);
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: TIMER_PER_QUESTION * 1000,
      useNativeDriver: false,
    }).start();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleAnswer(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [currentIdx, finished]);

  const handleAnswer = (idx: number | null) => {
    if (answered) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSelected(idx);
    setAnswered(true);
    const correct = idx === question?.correctIndex;
    if (correct) {
      setScore((s) => s + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setAnswers((prev) => [...prev, idx]);
  };

  const handleNext = () => {
    if (!quiz) return;
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    } else {
      setFinished(true);
      const earned = score * 50 + (answered && selected === question?.correctIndex ? 50 : 0);
      if (user?.role === "student") {
        updatePoints((user.points ?? 0) + earned);
      }
    }
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);

  if (!quiz) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Quiz not found.</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  if (finished) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    const earned = score * 50;
    const emoji = pct >= 80 ? "🏆" : pct >= 60 ? "🌟" : pct >= 40 ? "😊" : "💪";
    const msg = pct >= 80 ? "Excellent!" : pct >= 60 ? "Good job!" : pct >= 40 ? "Keep practicing!" : "Don't give up!";
    return (
      <View style={[styles.center, { backgroundColor: colors.background, paddingTop: topPt }]}>
        <View style={[styles.resultCard, { backgroundColor: colors.card }]}>
          <Text style={styles.resultEmoji}>{emoji}</Text>
          <Text style={[styles.resultTitle, { color: colors.foreground }]}>{msg}</Text>
          <Text style={[styles.resultScore, { color: colors.primary }]}>
            {score}/{quiz.questions.length}
          </Text>
          <Text style={[styles.resultPct, { color: colors.mutedForeground }]}>{pct}% correct</Text>
          <View style={[styles.earnedBadge, { backgroundColor: colors.accent + "22" }]}>
            <Text style={[styles.earnedText, { color: colors.accent }]}>+{earned} points earned! ⭐</Text>
          </View>
          <View style={styles.reviewList}>
            {quiz.questions.map((q, i) => (
              <View key={q.id} style={styles.reviewItem}>
                <Ionicons
                  name={answers[i] === q.correctIndex ? "checkmark-circle" : "close-circle"}
                  size={18}
                  color={answers[i] === q.correctIndex ? colors.success : colors.destructive}
                />
                <Text style={[styles.reviewQ, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {q.question}
                </Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={() => router.back()}
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!question) return null;

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });
  const timerColor = timeLeft <= 5 ? colors.destructive : timeLeft <= 10 ? colors.warning : colors.success;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt, backgroundColor: colors.card }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBack}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1, marginHorizontal: 12 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>{quiz.subject}</Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Question {currentIdx + 1} of {quiz.questions.length}
          </Text>
        </View>
        <View style={[styles.timerCircle, { borderColor: timerColor, backgroundColor: timerColor + "18" }]}>
          <Text style={[styles.timerText, { color: timerColor }]}>{timeLeft}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
        <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: timerColor }]} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Question */}
        <View style={[styles.questionCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.questionNum}>Q{currentIdx + 1}</Text>
          <Text style={styles.questionText}>{question.question}</Text>
        </View>

        {/* Options */}
        {question.options.map((opt, i) => {
          let bgColor = colors.card;
          let borderColor = colors.border;
          let textColor = colors.foreground;
          if (answered) {
            if (i === question.correctIndex) { bgColor = colors.success + "22"; borderColor = colors.success; textColor = colors.success; }
            else if (i === selected && i !== question.correctIndex) { bgColor = colors.destructive + "18"; borderColor = colors.destructive; textColor = colors.destructive; }
          } else if (selected === i) {
            bgColor = colors.primary + "18"; borderColor = colors.primary; textColor = colors.primary;
          }
          return (
            <Pressable
              key={i}
              onPress={() => handleAnswer(i)}
              disabled={answered}
              style={[styles.option, { backgroundColor: bgColor, borderColor }]}
            >
              <View style={[styles.optionLetter, { backgroundColor: borderColor + "33", borderColor }]}>
                <Text style={[styles.optionLetterText, { color: textColor }]}>
                  {["A", "B", "C", "D"][i]}
                </Text>
              </View>
              <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
              {answered && i === question.correctIndex && (
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              )}
            </Pressable>
          );
        })}

        {/* Explanation */}
        {answered && (
          <View style={[styles.explanation, { backgroundColor: colors.muted }]}>
            <Ionicons name="bulb-outline" size={16} color={colors.accent} style={{ marginRight: 8 }} />
            <Text style={[styles.explanationText, { color: colors.foreground }]} numberOfLines={4}>
              {question.explanation}
            </Text>
          </View>
        )}

        {answered && (
          <Pressable
            onPress={handleNext}
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.nextBtnText}>
              {currentIdx < quiz.questions.length - 1 ? "Next Question" : "See Results"}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12 },
  headerBack: { padding: 4 },
  headerTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  timerCircle: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 2.5,
    alignItems: "center", justifyContent: "center",
  },
  timerText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  progressTrack: { height: 4, width: "100%" },
  progressFill: { height: 4 },
  body: { padding: 16, paddingBottom: 40 },
  questionCard: { borderRadius: 18, padding: 20, marginBottom: 20 },
  questionNum: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  questionText: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold", lineHeight: 24 },
  option: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 12, borderWidth: 1.5, padding: 14, marginBottom: 10,
  },
  optionLetter: {
    width: 30, height: 30, borderRadius: 8, borderWidth: 1,
    alignItems: "center", justifyContent: "center", marginRight: 12,
  },
  optionLetterText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  optionText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  explanation: {
    flexDirection: "row", alignItems: "flex-start",
    borderRadius: 12, padding: 14, marginTop: 4, marginBottom: 16,
  },
  explanationText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  nextBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: 14, paddingVertical: 15,
  },
  nextBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  resultCard: {
    borderRadius: 24, padding: 28, alignItems: "center",
    shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4,
    width: "100%", maxWidth: 360,
  },
  resultEmoji: { fontSize: 56, marginBottom: 12 },
  resultTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 8 },
  resultScore: { fontSize: 48, fontFamily: "Inter_700Bold" },
  resultPct: { fontSize: 15, fontFamily: "Inter_400Regular", marginTop: 4, marginBottom: 16 },
  earnedBadge: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginBottom: 20 },
  earnedText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  reviewList: { width: "100%", marginBottom: 20 },
  reviewItem: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  reviewQ: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular" },
  doneBtn: { borderRadius: 14, paddingHorizontal: 40, paddingVertical: 14, width: "100%", alignItems: "center" },
  doneBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  backBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12, marginTop: 16 },
  backBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
