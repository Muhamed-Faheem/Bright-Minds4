import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { DAYS } from "@/data/seedData";

export default function TimetableScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { timetable } = useData();
  const [activeDay, setActiveDay] = useState(DAYS[Math.min(new Date().getDay() - 1, 4)] ?? "Monday");

  const dayEntries = timetable.filter((t) => t.day === activeDay);
  const topPt = insets.top + (Platform.OS === "web" ? 67 : 0);
  const botPt = insets.bottom + (Platform.OS === "web" ? 34 : 90);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPt + 8, paddingBottom: botPt }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.foreground, paddingHorizontal: 16 }]}>Timetable 📅</Text>

        {/* Day Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
          {DAYS.map((day) => (
            <Pressable
              key={day}
              onPress={() => setActiveDay(day)}
              style={[
                styles.dayBtn,
                {
                  backgroundColor: activeDay === day ? colors.primary : colors.card,
                  borderColor: activeDay === day ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.dayBtnText, { color: activeDay === day ? "#fff" : colors.foreground }]}>
                {day.slice(0, 3)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Entries */}
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          {dayEntries.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No classes on this day</Text>
            </View>
          ) : (
            dayEntries.map((entry, i) => (
              <View key={entry.id} style={styles.entryRow}>
                <View style={styles.timeCol}>
                  <Text style={[styles.time, { color: colors.mutedForeground }]}>
                    {entry.time.split(" - ")[0]}
                  </Text>
                  {i < dayEntries.length - 1 && (
                    <View style={[styles.timeLine, { backgroundColor: colors.border }]} />
                  )}
                </View>
                <View style={[styles.entryCard, { backgroundColor: entry.color + "18", borderLeftColor: entry.color }]}>
                  <Text style={[styles.entrySubject, { color: colors.foreground }]}>{entry.subject}</Text>
                  <Text style={[styles.entryMeta, { color: colors.mutedForeground }]}>
                    {entry.teacher} · {entry.room}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Legend */}
        <View style={[styles.legend, { marginHorizontal: 16 }]}>
          <Text style={[styles.legendTitle, { color: colors.foreground }]}>Subject Colors</Text>
          <View style={styles.legendGrid}>
            {[...new Set(timetable.map((t) => t.subject))].map((sub) => {
              const color = timetable.find((t) => t.subject === sub)?.color ?? colors.primary;
              return (
                <View key={sub} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: color }]} />
                  <Text style={[styles.legendText, { color: colors.foreground }]}>{sub}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 16 },
  dayScroll: { marginBottom: 4 },
  dayBtn: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1.5 },
  dayBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  entryRow: { flexDirection: "row", marginBottom: 4 },
  timeCol: { width: 60, alignItems: "center", paddingTop: 14 },
  time: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  timeLine: { flex: 1, width: 1.5, marginTop: 4 },
  entryCard: {
    flex: 1, borderRadius: 14, padding: 14, marginLeft: 10, marginBottom: 8,
    borderLeftWidth: 4,
  },
  entrySubject: { fontSize: 15, fontFamily: "Inter_700Bold" },
  entryMeta: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  empty: { alignItems: "center", paddingTop: 40 },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  legend: { marginTop: 16, padding: 16, borderRadius: 14 },
  legendTitle: { fontSize: 14, fontFamily: "Inter_700Bold", marginBottom: 10 },
  legendGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
