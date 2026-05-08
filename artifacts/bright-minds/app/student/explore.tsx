import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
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

const CHALLENGE_COLORS: Record<string, string> = {
  maths: "#6366F1",
  riddle: "#F59E0B",
  word: "#0EA5E9",
  gk: "#22C55E",
  puzzle: "#EC4899",
};

const CHALLENGE_EMOJIS: Record<string, string> = {
  maths: "🔢",
  riddle: "🤔",
  word: "📝",
  gk: "🌍",
  puzzle: "🧩",
};

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, updatePoints } = useAuth();
  const { challenges, aiCards } = useData();
  const student = user?.role === "student" ? user : null;

  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [revealedAnswers, setRevealedAnswers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"challenges" | "learning">("challenges");
  const [currentCardIdx, setCurrentCardIdx] = useState(0);

  const handleRevealAnswer = (id: string, pts: number) => {
    if (revealedAnswers.includes(id)) return;
    setRevealedAnswers((prev) => [...prev, id]);
  };

  const handleComplete = (id: string, pts: number) => {
    if (completedChallenges.includes(id)) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCompletedChallenges((prev) => [...prev, id]);
    if (student) updatePoints((student.points ?? 0) + pts);
    Alert.alert("Challenge Complete! 🎉", `You earned +${pts} points!`);
  };

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);
  const currentCard = aiCards[currentCardIdx % aiCards.length];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground, paddingHorizontal: 16 }]}>Explore ✨</Text>

        {/* Tabs */}
        <View style={[styles.tabsRow, { backgroundColor: colors.secondary, marginHorizontal: 16 }]}>
          {(["challenges", "learning"] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabBtn, activeTab === tab && { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.tabText, { color: activeTab === tab ? "#fff" : colors.mutedForeground }]}>
                {tab === "challenges" ? "⚡ Challenges" : "🧠 AI Learning"}
              </Text>
            </Pressable>
          ))}
        </View>

        {activeTab === "challenges" ? (
          <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              Complete challenges to earn points!
            </Text>
            {challenges.map((challenge) => {
              const done = completedChallenges.includes(challenge.id);
              const revealed = revealedAnswers.includes(challenge.id);
              const color = CHALLENGE_COLORS[challenge.type] ?? colors.primary;
              return (
                <View
                  key={challenge.id}
                  style={[
                    styles.challengeCard,
                    { backgroundColor: colors.card, borderTopColor: color, opacity: done ? 0.7 : 1 },
                  ]}
                >
                  <View style={styles.challengeHeader}>
                    <View style={[styles.challengeIconBg, { backgroundColor: color + "22" }]}>
                      <Text style={styles.challengeEmoji}>{CHALLENGE_EMOJIS[challenge.type]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.challengeTitle, { color: colors.foreground }]}>{challenge.title}</Text>
                      <View style={[styles.ptsBadge, { backgroundColor: color + "22" }]}>
                        <Text style={[styles.ptsText, { color }]}>+{challenge.points} pts</Text>
                      </View>
                    </View>
                    {done && <Ionicons name="checkmark-circle" size={24} color={colors.success} />}
                  </View>

                  <Text style={[styles.challengeContent, { color: colors.foreground }]}>
                    {challenge.content}
                  </Text>

                  {!revealed && !done && (
                    <Pressable
                      onPress={() => handleRevealAnswer(challenge.id, challenge.points)}
                      style={[styles.hintBtn, { backgroundColor: colors.muted }]}
                    >
                      <Ionicons name="bulb-outline" size={14} color={colors.accent} />
                      <Text style={[styles.hintText, { color: colors.accent }]}>Show Hint</Text>
                    </Pressable>
                  )}

                  {revealed && !done && (
                    <>
                      <View style={[styles.hintBox, { backgroundColor: colors.accent + "18" }]}>
                        <Text style={[styles.hintLabel, { color: colors.accent }]}>Hint: </Text>
                        <Text style={[styles.hintContent, { color: colors.foreground }]}>{challenge.hint}</Text>
                      </View>
                      <View style={[styles.answerBox, { backgroundColor: colors.success + "18" }]}>
                        <Text style={[styles.answerLabel, { color: colors.success }]}>Answer: </Text>
                        <Text style={[styles.answerContent, { color: colors.foreground }]}>{challenge.answer}</Text>
                      </View>
                      <Pressable
                        onPress={() => handleComplete(challenge.id, challenge.points)}
                        style={[styles.completeBtn, { backgroundColor: color }]}
                      >
                        <Ionicons name="checkmark" size={16} color="#fff" />
                        <Text style={styles.completeBtnText}>I got it! +{challenge.points} pts</Text>
                      </Pressable>
                    </>
                  )}

                  {done && (
                    <View style={[styles.doneTag, { backgroundColor: colors.success + "22" }]}>
                      <Text style={[styles.doneText, { color: colors.success }]}>Challenge completed! 🎉</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              5 minutes of daily learning 🌟
            </Text>
            <View style={[styles.aiNavRow, { marginBottom: 12 }]}>
              <Pressable
                onPress={() => setCurrentCardIdx((i) => Math.max(0, i - 1))}
                style={[styles.navBtn, { backgroundColor: colors.muted }]}
                disabled={currentCardIdx === 0}
              >
                <Ionicons name="chevron-back" size={20} color={currentCardIdx === 0 ? colors.border : colors.primary} />
              </Pressable>
              <Text style={[styles.cardCounter, { color: colors.mutedForeground }]}>
                {currentCardIdx + 1} / {aiCards.length}
              </Text>
              <Pressable
                onPress={() => setCurrentCardIdx((i) => Math.min(aiCards.length - 1, i + 1))}
                style={[styles.navBtn, { backgroundColor: colors.muted }]}
                disabled={currentCardIdx === aiCards.length - 1}
              >
                <Ionicons name="chevron-forward" size={20} color={currentCardIdx === aiCards.length - 1 ? colors.border : colors.primary} />
              </Pressable>
            </View>

            <View style={[styles.aiCard, { backgroundColor: colors.primary }]}>
              <Text style={styles.aiEmoji}>{currentCard.emoji}</Text>
              <Text style={styles.aiTitle}>{currentCard.title}</Text>
              <Text style={styles.aiContent}>{currentCard.content.replace(/\*\*/g, "")}</Text>
            </View>

            <View style={[styles.funFactCard, { backgroundColor: colors.accent + "22", borderColor: colors.accent }]}>
              <Text style={[styles.funFactLabel, { color: colors.accent }]}>⭐ Fun Fact!</Text>
              <Text style={[styles.funFactContent, { color: colors.foreground }]}>{currentCard.funFact}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 16 },
  tabsRow: { flexDirection: "row", borderRadius: 14, padding: 4, marginBottom: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  sectionLabel: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  challengeCard: {
    borderRadius: 14, padding: 16, marginBottom: 12,
    borderTopWidth: 3,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 1,
  },
  challengeHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  challengeIconBg: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", marginRight: 12 },
  challengeEmoji: { fontSize: 20 },
  challengeTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  ptsBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start", marginTop: 2 },
  ptsText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  challengeContent: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20, marginBottom: 12 },
  hintBtn: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, alignSelf: "flex-start" },
  hintText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  hintBox: { flexDirection: "row", borderRadius: 10, padding: 10, marginBottom: 8 },
  hintLabel: { fontSize: 13, fontFamily: "Inter_700Bold" },
  hintContent: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  answerBox: { flexDirection: "row", borderRadius: 10, padding: 10, marginBottom: 12 },
  answerLabel: { fontSize: 13, fontFamily: "Inter_700Bold" },
  answerContent: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular" },
  completeBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 12, paddingVertical: 12 },
  completeBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },
  doneTag: { borderRadius: 10, padding: 10, alignItems: "center" },
  doneText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  aiNavRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  navBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  cardCounter: { fontSize: 13, fontFamily: "Inter_500Medium" },
  aiCard: { borderRadius: 20, padding: 20, marginBottom: 14 },
  aiEmoji: { fontSize: 40, marginBottom: 10 },
  aiTitle: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold", marginBottom: 10 },
  aiContent: { color: "rgba(255,255,255,0.9)", fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  funFactCard: { borderRadius: 14, padding: 16, borderWidth: 1.5 },
  funFactLabel: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 8 },
  funFactContent: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
});
