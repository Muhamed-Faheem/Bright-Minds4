import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";

const RANK_COLORS = ["#F59E0B", "#9CA3AF", "#CD7F32", "#6366F1", "#6366F1"];
const RANK_EMOJIS = ["🥇", "🥈", "🥉"];

export default function LeaderboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { leaderboard } = useData();

  const sorted = [...leaderboard].sort((a, b) => b.points - a.points);
  const myRank = sorted.findIndex((s) => s.id === user?.id) + 1;
  const topThree = sorted.slice(0, 3);

  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Text style={[styles.title, { color: colors.foreground, paddingHorizontal: 16 }]}>
              Leaderboard 🏆
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground, paddingHorizontal: 16 }]}>
              Top learners of the week
            </Text>

            {/* Podium */}
            <View style={styles.podium}>
              {/* 2nd */}
              <View style={styles.podiumSlot}>
                <Text style={styles.podiumAvatar}>{topThree[1]?.avatar ?? "👤"}</Text>
                <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={1}>
                  {topThree[1]?.name.split(" ")[0]}
                </Text>
                <View style={[styles.podiumBase, { backgroundColor: "#9CA3AF", height: 60 }]}>
                  <Text style={styles.podiumRank}>2</Text>
                </View>
              </View>
              {/* 1st */}
              <View style={[styles.podiumSlot, { marginTop: -20 }]}>
                <Text style={{ fontSize: 20 }}>👑</Text>
                <Text style={[styles.podiumAvatar, { fontSize: 40 }]}>{topThree[0]?.avatar ?? "👤"}</Text>
                <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={1}>
                  {topThree[0]?.name.split(" ")[0]}
                </Text>
                <View style={[styles.podiumBase, { backgroundColor: "#F59E0B", height: 80 }]}>
                  <Text style={styles.podiumRank}>1</Text>
                </View>
              </View>
              {/* 3rd */}
              <View style={styles.podiumSlot}>
                <Text style={styles.podiumAvatar}>{topThree[2]?.avatar ?? "👤"}</Text>
                <Text style={[styles.podiumName, { color: colors.foreground }]} numberOfLines={1}>
                  {topThree[2]?.name.split(" ")[0]}
                </Text>
                <View style={[styles.podiumBase, { backgroundColor: "#CD7F32", height: 44 }]}>
                  <Text style={styles.podiumRank}>3</Text>
                </View>
              </View>
            </View>

            {/* My rank card */}
            {myRank > 0 && (
              <View style={[styles.myRankCard, { backgroundColor: colors.primary }]}>
                <Text style={styles.myRankLabel}>Your Rank</Text>
                <Text style={styles.myRankValue}>#{myRank}</Text>
                <Text style={styles.myRankPts}>{user?.role === "student" ? user.points : 0} pts</Text>
              </View>
            )}

            <Text style={[styles.listTitle, { color: colors.foreground }]}>All Students</Text>
          </>
        }
        renderItem={({ item, index }) => {
          const isMe = item.id === user?.id;
          const rankColor = RANK_COLORS[Math.min(index, 4)];
          return (
            <View style={[
              styles.row,
              {
                backgroundColor: isMe ? colors.primary + "18" : colors.card,
                borderColor: isMe ? colors.primary : "transparent",
                marginHorizontal: 16,
              },
            ]}>
              <Text style={styles.rankEmoji}>{RANK_EMOJIS[index] ?? `${index + 1}`}</Text>
              <Text style={styles.rowAvatar}>{item.avatar}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowName, { color: colors.foreground }]}>
                  {item.name}{isMe ? " (You)" : ""}
                </Text>
                <View style={styles.badgesRow}>
                  {item.badges.slice(0, 2).map((b) => (
                    <Text key={b} style={[styles.rowBadge, { color: rankColor }]}>🏅 {b}</Text>
                  ))}
                </View>
              </View>
              <View style={[styles.ptsBadge, { backgroundColor: rankColor + "22" }]}>
                <Text style={[styles.ptsText, { color: rankColor }]}>⭐ {item.points}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 20 },
  podium: { flexDirection: "row", justifyContent: "center", alignItems: "flex-end", paddingHorizontal: 20, marginBottom: 20 },
  podiumSlot: { flex: 1, alignItems: "center" },
  podiumAvatar: { fontSize: 32, marginBottom: 4 },
  podiumName: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 6, textAlign: "center" },
  podiumBase: { width: "100%", borderTopLeftRadius: 8, borderTopRightRadius: 8, alignItems: "center", justifyContent: "center" },
  podiumRank: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold" },
  myRankCard: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    marginHorizontal: 16, borderRadius: 14, padding: 16, marginBottom: 20,
  },
  myRankLabel: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontFamily: "Inter_500Medium" },
  myRankValue: { color: "#fff", fontSize: 28, fontFamily: "Inter_700Bold" },
  myRankPts: { color: "rgba(255,255,255,0.9)", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  listTitle: { fontSize: 16, fontFamily: "Inter_700Bold", paddingHorizontal: 16, marginBottom: 10 },
  row: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, padding: 12, marginBottom: 8, borderWidth: 1.5,
  },
  rankEmoji: { width: 30, fontSize: 18, textAlign: "center" },
  rowAvatar: { fontSize: 28, marginHorizontal: 10 },
  rowName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  badgesRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 2 },
  rowBadge: { fontSize: 10, fontFamily: "Inter_400Regular" },
  ptsBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, minWidth: 60, alignItems: "center" },
  ptsText: { fontSize: 12, fontFamily: "Inter_700Bold" },
});
