import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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
import { SUBJECT_COLORS } from "@/data/seedData";

const SUBJECT_EMOJIS: Record<string, string> = {
  Mathematics: "🔢",
  Science: "🔬",
  English: "📖",
  GK: "🌍",
  "Islamic Studies": "☪️",
};

export default function QuizzesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { quizzes } = useData();
  const student = user?.role === "student" ? user : null;

  const availableSubjects = [...new Set(quizzes.map((q) => q.subject))].filter(
    (s) => s !== "Islamic Studies" || (student?.isIslamic === true)
  );

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt, paddingHorizontal: 16 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Quiz Time! 🎯</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Choose a subject and test your knowledge
      </Text>

      {availableSubjects.map((subject) => {
        const subjectQuizzes = quizzes.filter((q) => q.subject === subject);
        const color = SUBJECT_COLORS[subject] ?? colors.primary;
        return (
          <View key={subject} style={styles.subjectSection}>
            <View style={styles.subjectHeader}>
              <View style={[styles.subjectIconBg, { backgroundColor: color + "22" }]}>
                <Text style={styles.subjectEmoji}>{SUBJECT_EMOJIS[subject] ?? "📝"}</Text>
              </View>
              <Text style={[styles.subjectName, { color: colors.foreground }]}>{subject}</Text>
              <View style={[styles.countBadge, { backgroundColor: color + "22" }]}>
                <Text style={[styles.countText, { color }]}>{subjectQuizzes.length} quiz{subjectQuizzes.length !== 1 ? "zes" : ""}</Text>
              </View>
            </View>
            {subjectQuizzes.map((quiz) => (
              <Pressable
                key={quiz.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push(`/student/quiz/${encodeURIComponent(quiz.id)}` as any);
                }}
                style={({ pressed }) => [
                  styles.quizCard,
                  { backgroundColor: colors.card, borderLeftColor: color, shadowColor: color },
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.quizTitle, { color: colors.foreground }]}>{quiz.title}</Text>
                  <Text style={[styles.quizMeta, { color: colors.mutedForeground }]}>
                    {quiz.questions.length} questions · {quiz.durationSeconds}s per question
                  </Text>
                </View>
                <View style={[styles.startBtn, { backgroundColor: color }]}>
                  <Ionicons name="play" size={14} color="#fff" />
                  <Text style={styles.startBtnText}>Start</Text>
                </View>
              </Pressable>
            ))}
          </View>
        );
      })}

      {/* Daily Random Quiz */}
      <View style={[styles.randomCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.randomEmoji}>🎲</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.randomTitle}>Daily Random Quiz</Text>
          <Text style={styles.randomSub}>Mixed questions from all subjects</Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            const allSubjectIds = availableSubjects.map((s) => quizzes.find((q) => q.subject === s)?.id).filter(Boolean);
            const randomId = allSubjectIds[Math.floor(Math.random() * allSubjectIds.length)];
            if (randomId) router.push(`/student/quiz/${encodeURIComponent(randomId)}` as any);
          }}
          style={styles.randomBtn}
        >
          <Text style={styles.randomBtnText}>Play!</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 24 },
  subjectSection: { marginBottom: 20 },
  subjectHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  subjectIconBg: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 10 },
  subjectEmoji: { fontSize: 18 },
  subjectName: { flex: 1, fontSize: 16, fontFamily: "Inter_700Bold" },
  countBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  countText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  quizCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 14, marginBottom: 8,
    borderLeftWidth: 4,
    shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  quizTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  quizMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  startBtn: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  startBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  randomCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 18, padding: 18, marginBottom: 20, gap: 12,
  },
  randomEmoji: { fontSize: 32 },
  randomTitle: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  randomSub: { color: "rgba(255,255,255,0.8)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  randomBtn: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 20, paddingHorizontal: 18, paddingVertical: 9 },
  randomBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
});
