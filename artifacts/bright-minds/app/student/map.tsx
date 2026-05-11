import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";

interface MapLocation {
  id: string;
  name: string;
  emoji: string;
  description: string;
  subject: string;
  color: string;
  bgColor: string;
  unlockCondition: string;
  requiredPoints: number;
  x: number;
  y: number;
  reward: string;
  funFact: string;
}

const MAP_LOCATIONS: MapLocation[] = [
  {
    id: "maths-kingdom",
    name: "Maths Kingdom",
    emoji: "🏰",
    description: "The land of numbers, shapes, and great puzzles!",
    subject: "Mathematics",
    color: "#6366F1",
    bgColor: "#EEF2FF",
    unlockCondition: "Starting location — always open!",
    requiredPoints: 0,
    x: 160, y: 620,
    reward: "🔢 Number Crown",
    funFact: "Did you know? The word 'mathematics' comes from the Greek word meaning 'learning'!",
  },
  {
    id: "science-island",
    name: "Science Island",
    emoji: "🌋",
    description: "A mysterious island full of experiments and discoveries!",
    subject: "Science",
    color: "#22C55E",
    bgColor: "#F0FDF4",
    unlockCondition: "Earn 200+ points",
    requiredPoints: 200,
    x: 260, y: 500,
    reward: "🔬 Lab Goggles",
    funFact: "A bolt of lightning is 5 times hotter than the surface of the Sun!",
  },
  {
    id: "english-forest",
    name: "English Forest",
    emoji: "🌳",
    description: "A magical forest where words come to life!",
    subject: "English",
    color: "#0EA5E9",
    bgColor: "#F0F9FF",
    unlockCondition: "Earn 400+ points",
    requiredPoints: 400,
    x: 100, y: 390,
    reward: "📖 Story Scroll",
    funFact: "'Bookkeeper' is the only common English word with 3 double letters in a row!",
  },
  {
    id: "gk-volcano",
    name: "Knowledge Volcano",
    emoji: "🌍",
    description: "Erupting with facts about the world around you!",
    subject: "GK",
    color: "#F59E0B",
    bgColor: "#FFFBEB",
    unlockCondition: "Earn 600+ points",
    requiredPoints: 600,
    x: 240, y: 300,
    reward: "🌍 World Compass",
    funFact: "There are more possible chess games than atoms in the observable universe!",
  },
  {
    id: "art-valley",
    name: "Art Valley",
    emoji: "🎨",
    description: "A colourful valley where creativity has no limits!",
    subject: "Art",
    color: "#A855F7",
    bgColor: "#FAF5FF",
    unlockCondition: "Earn 800+ points",
    requiredPoints: 800,
    x: 80, y: 200,
    reward: "🎨 Golden Brush",
    funFact: "The Mona Lisa has no eyebrows — it was the fashion in Renaissance Florence to shave them!",
  },
  {
    id: "computer-city",
    name: "Tech City",
    emoji: "🤖",
    description: "A futuristic city run by robots and code!",
    subject: "Computer",
    color: "#F97316",
    bgColor: "#FFF7ED",
    unlockCondition: "Earn 1000+ points",
    requiredPoints: 1000,
    x: 240, y: 130,
    reward: "💻 Circuit Badge",
    funFact: "The first computer bug was an actual bug — a moth found inside a Harvard computer in 1947!",
  },
  {
    id: "pe-stadium",
    name: "Champion Stadium",
    emoji: "🏆",
    description: "Home of champions, speed, and teamwork!",
    subject: "Physical Education",
    color: "#EC4899",
    bgColor: "#FFF0F7",
    unlockCondition: "Earn 1200+ points",
    requiredPoints: 1200,
    x: 130, y: 60,
    reward: "🏅 Gold Medal",
    funFact: "Your heart beats about 100,000 times every single day!",
  },
  {
    id: "islamic-palace",
    name: "Wisdom Palace",
    emoji: "🕌",
    description: "A beautiful palace of knowledge and wisdom!",
    subject: "Islamic Studies",
    color: "#10B981",
    bgColor: "#ECFDF5",
    unlockCondition: "Earn 1400+ points",
    requiredPoints: 1400,
    x: 260, y: -40,
    reward: "⭐ Star of Wisdom",
    funFact: "Muslim scholars invented algebra, the word coming from Al-Jabr by Al-Khwarizmi!",
  },
];

const PATH_POINTS = MAP_LOCATIONS.map((l) => ({ x: l.x, y: l.y }));

function PulseDot({ color, size = 14 }: { color: string; size?: number }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.4, duration: 700, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [scale]);
  return (
    <Animated.View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color + "55", transform: [{ scale }],
      position: "absolute", top: -size / 2 + 3, left: -size / 2 + 3,
    }} />
  );
}

function FloatAnim({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const translateY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, { toValue: -6, duration: 1200, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: 0, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    }, delay);
  }, [translateY, delay]);
  return <Animated.View style={{ transform: [{ translateY }] }}>{children}</Animated.View>;
}

export default function AdventureMapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { quizResults, homework, unlockedLocations, unlockLocation } = useData();
  const [selected, setSelected] = useState<MapLocation | null>(null);
  const [justUnlocked, setJustUnlocked] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const points = user?.role === "student" ? (user as any).points ?? 0 : 0;

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  const isUnlocked = (loc: MapLocation) =>
    points >= loc.requiredPoints || unlockedLocations.includes(loc.id);

  const handleNodePress = (loc: MapLocation) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isUnlocked(loc) && !unlockedLocations.includes(loc.id)) {
      unlockLocation(loc.id);
      setJustUnlocked(loc.id);
      setTimeout(() => setJustUnlocked(null), 2000);
    }
    setSelected(loc);
  };

  const unlockedCount = MAP_LOCATIONS.filter((l) => isUnlocked(l)).length;
  const nextLock = MAP_LOCATIONS.find((l) => !isUnlocked(l));

  const MAP_WIDTH = 360;
  const MAP_HEIGHT = 720;
  const NODE_R = 30;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 8, backgroundColor: colors.background }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Adventure Map 🗺️</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {unlockedCount}/{MAP_LOCATIONS.length} kingdoms explored
          </Text>
        </View>
        <View style={[styles.pointsBadge, { backgroundColor: "#6366F1" }]}>
          <Text style={styles.pointsText}>⭐ {points}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
        <View style={[styles.progressFill, { width: `${(unlockedCount / MAP_LOCATIONS.length) * 100}%` as any, backgroundColor: "#6366F1" }]} />
      </View>
      {nextLock && (
        <Text style={[styles.nextHint, { color: colors.mutedForeground }]}>
          🔒 {nextLock.name} unlocks at {nextLock.requiredPoints} pts — {Math.max(0, nextLock.requiredPoints - points)} to go!
        </Text>
      )}

      {/* Map canvas */}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: botPt + 16, paddingTop: 16, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
        onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })}
      >
        <View style={{ width: MAP_WIDTH, height: MAP_HEIGHT + 60, alignSelf: "center", position: "relative" }}>

          {/* Decorative background elements */}
          <Text style={[styles.deco, { top: 560, left: 20 }]}>☁️</Text>
          <Text style={[styles.deco, { top: 490, left: 300 }]}>☁️</Text>
          <Text style={[styles.deco, { top: 320, left: 30 }]}>🌲</Text>
          <Text style={[styles.deco, { top: 340, left: 290 }]}>🌴</Text>
          <Text style={[styles.deco, { top: 170, left: 200 }]}>⛰️</Text>
          <Text style={[styles.deco, { top: 440, left: 60 }]}>🌊</Text>
          <Text style={[styles.deco, { top: 240, left: 150 }]}>🌺</Text>
          <Text style={[styles.deco, { top: 100, left: 30 }]}>🦋</Text>
          <Text style={[styles.deco, { top: 60, left: 200 }]}>⭐</Text>
          <Text style={[styles.deco, { top: -20, left: 80 }]}>🌟</Text>

          {/* Winding path dots between nodes */}
          {MAP_LOCATIONS.slice(0, -1).map((loc, i) => {
            const next = MAP_LOCATIONS[i + 1];
            const dx = next.x - loc.x;
            const dy = next.y - loc.y;
            const steps = 6;
            const unlocked = isUnlocked(loc) && isUnlocked(next);
            return Array.from({ length: steps }).map((_, j) => {
              const t = (j + 1) / (steps + 1);
              const px = loc.x + dx * t;
              const py = loc.y + dy * t;
              return (
                <View key={`path-${i}-${j}`} style={{
                  position: "absolute",
                  left: px - 3,
                  top: py - 3,
                  width: 6, height: 6,
                  borderRadius: 3,
                  backgroundColor: unlocked ? "#6366F1" : colors.border,
                  opacity: unlocked ? 0.7 : 0.4,
                }} />
              );
            });
          })}

          {/* Location nodes */}
          {MAP_LOCATIONS.map((loc, i) => {
            const unlocked = isUnlocked(loc);
            const isNew = justUnlocked === loc.id;
            return (
              <Pressable
                key={loc.id}
                onPress={() => handleNodePress(loc)}
                style={[
                  styles.node,
                  {
                    left: loc.x - NODE_R,
                    top: loc.y - NODE_R,
                    width: NODE_R * 2,
                    height: NODE_R * 2,
                    borderRadius: NODE_R,
                    backgroundColor: unlocked ? loc.color : colors.muted,
                    borderColor: unlocked ? loc.color : colors.border,
                    shadowColor: unlocked ? loc.color : "transparent",
                  },
                ]}
              >
                {unlocked && <PulseDot color={loc.color} size={NODE_R * 2 + 16} />}
                <FloatAnim delay={i * 200}>
                  <Text style={{ fontSize: 22 }}>{unlocked ? loc.emoji : "🔒"}</Text>
                </FloatAnim>
                {isNew && (
                  <View style={styles.newBadge}>
                    <Text style={styles.newBadgeText}>NEW!</Text>
                  </View>
                )}
              </Pressable>
            );
          })}

          {/* Location labels */}
          {MAP_LOCATIONS.map((loc) => {
            const unlocked = isUnlocked(loc);
            const labelLeft = loc.x > 200 ? loc.x - NODE_R - 90 : loc.x + NODE_R + 6;
            return (
              <View key={`label-${loc.id}`} style={[
                styles.label,
                {
                  left: labelLeft,
                  top: loc.y - 14,
                  backgroundColor: unlocked ? loc.color + "EE" : colors.muted,
                }
              ]}>
                <Text style={[styles.labelText, { color: unlocked ? "#fff" : colors.mutedForeground }]} numberOfLines={1}>
                  {loc.name}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Location Detail Modal */}
      <Modal visible={!!selected} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.overlay} onPress={() => setSelected(null)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]} onPress={() => {}}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />

            {selected && (() => {
              const unlocked = isUnlocked(selected);
              return (
                <>
                  <View style={[styles.modalHero, { backgroundColor: selected.bgColor }]}>
                    <Text style={styles.modalEmoji}>{unlocked ? selected.emoji : "🔒"}</Text>
                    <View style={[styles.modalBadge, { backgroundColor: selected.color }]}>
                      <Text style={styles.modalBadgeText}>{selected.subject}</Text>
                    </View>
                  </View>

                  <Text style={[styles.modalTitle, { color: colors.foreground }]}>{selected.name}</Text>
                  <Text style={[styles.modalDesc, { color: colors.mutedForeground }]}>{selected.description}</Text>

                  {unlocked ? (
                    <>
                      <View style={[styles.infoRow, { backgroundColor: "#FFF9E6" }]}>
                        <Text style={styles.infoLabel}>🎁 Reward earned</Text>
                        <Text style={styles.infoValue}>{selected.reward}</Text>
                      </View>
                      <View style={[styles.funFactBox, { backgroundColor: selected.bgColor, borderColor: selected.color + "55" }]}>
                        <Text style={[styles.funFactTitle, { color: selected.color }]}>💡 Fun Fact!</Text>
                        <Text style={[styles.funFactText, { color: colors.foreground }]}>{selected.funFact}</Text>
                      </View>
                      <Pressable
                        onPress={() => { setSelected(null); router.push("/student/quizzes" as any); }}
                        style={[styles.actionBtn, { backgroundColor: selected.color }]}
                      >
                        <Ionicons name="school-outline" size={18} color="#fff" />
                        <Text style={styles.actionBtnText}>Practice {selected.subject}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <View style={[styles.lockedBox, { backgroundColor: "#FFF3CD", borderColor: "#F59E0B55" }]}>
                        <Ionicons name="lock-closed" size={22} color="#F59E0B" />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.lockedTitle}>Keep earning points!</Text>
                          <Text style={styles.lockedDesc}>{selected.unlockCondition}</Text>
                        </View>
                      </View>
                      <View style={[styles.progressBarSmall, { backgroundColor: colors.muted }]}>
                        <View style={[styles.progressFillSmall, {
                          width: `${Math.min(100, (points / selected.requiredPoints) * 100)}%` as any,
                          backgroundColor: selected.color,
                        }]} />
                      </View>
                      <Text style={[styles.progressLabel, { color: colors.mutedForeground }]}>
                        {points} / {selected.requiredPoints} pts ({Math.max(0, selected.requiredPoints - points)} more needed)
                      </Text>
                      <Pressable
                        onPress={() => { setSelected(null); router.push("/student/quizzes" as any); }}
                        style={[styles.actionBtn, { backgroundColor: "#6366F1" }]}
                      >
                        <Ionicons name="flash-outline" size={18} color="#fff" />
                        <Text style={styles.actionBtnText}>Earn points now!</Text>
                      </Pressable>
                    </>
                  )}

                  <Pressable onPress={() => setSelected(null)} style={[styles.cancelBtn, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Close</Text>
                  </Pressable>
                </>
              );
            })()}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 16, paddingBottom: 10 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  pointsBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  pointsText: { color: "#fff", fontSize: 14, fontFamily: "Inter_700Bold" },
  progressBar: { height: 6, marginHorizontal: 16, borderRadius: 3, marginBottom: 4 },
  progressFill: { height: 6, borderRadius: 3 },
  nextHint: { fontSize: 11, fontFamily: "Inter_500Medium", paddingHorizontal: 16, marginBottom: 8 },
  deco: { position: "absolute", fontSize: 22, opacity: 0.6 },
  node: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  newBadge: { position: "absolute", top: -10, right: -6, backgroundColor: "#F59E0B", borderRadius: 8, paddingHorizontal: 5, paddingVertical: 2 },
  newBadgeText: { color: "#fff", fontSize: 8, fontFamily: "Inter_700Bold" },
  label: { position: "absolute", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, maxWidth: 90 },
  labelText: { fontSize: 9, fontFamily: "Inter_700Bold" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  handle: { width: 44, height: 5, borderRadius: 3, alignSelf: "center", marginBottom: 16 },
  modalCard: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  modalHero: { borderRadius: 20, alignItems: "center", paddingVertical: 24, marginBottom: 16 },
  modalEmoji: { fontSize: 56, marginBottom: 10 },
  modalBadge: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 5 },
  modalBadgeText: { color: "#fff", fontSize: 12, fontFamily: "Inter_700Bold" },
  modalTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 6 },
  modalDesc: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 14, lineHeight: 20 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12 },
  infoLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#92400E" },
  infoValue: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#92400E" },
  funFactBox: { borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1 },
  funFactTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 4 },
  funFactText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  lockedBox: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1 },
  lockedTitle: { fontSize: 13, fontFamily: "Inter_700Bold", color: "#92400E" },
  lockedDesc: { fontSize: 12, fontFamily: "Inter_400Regular", color: "#92400E", marginTop: 2 },
  progressBarSmall: { height: 8, borderRadius: 4, marginBottom: 6, overflow: "hidden" },
  progressFillSmall: { height: 8, borderRadius: 4 },
  progressLabel: { fontSize: 12, fontFamily: "Inter_500Medium", marginBottom: 14 },
  actionBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 14, paddingVertical: 15, marginBottom: 10 },
  actionBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  cancelBtn: { borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  cancelText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
