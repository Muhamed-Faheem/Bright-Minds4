import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData } from "@/contexts/DataContext";
import { useColors } from "@/hooks/useColors";
import { DAYS } from "@/data/seedData";

export default function ParentTimetableScreen() {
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
        <View style={{ paddingHorizontal: 16 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>Timetable 📅</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Class 4S weekly schedule
          </Text>
        </View>

        {/* Day Selector */}
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          style={{ marginBottom: 16 }}
        >
          {DAYS.map((day) => {
            const count = timetable.filter((t) => t.day === day).length;
            return (
              <Pressable
                key={day}
                onPress={() => setActiveDay(day)}
                style={[
                  styles.dayBtn,
                  {
                    backgroundColor: activeDay === day ? colors.accent : colors.card,
                    borderColor: activeDay === day ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text style={[styles.dayBtnText, { color: activeDay === day ? "#fff" : colors.foreground }]}>
                  {day.slice(0, 3)}
                </Text>
                <Text style={[styles.dayCount, { color: activeDay === day ? "rgba(255,255,255,0.8)" : colors.mutedForeground }]}>
                  {count} classes
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Entries */}
        <View style={{ paddingHorizontal: 16 }}>
          {dayEntries.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No classes on {activeDay}</Text>
            </View>
          ) : (
            dayEntries.map((entry, i) => (
              <View key={entry.id} style={styles.entryRow}>
                <View style={styles.timeCol}>
                  <Text style={[styles.timeText, { color: colors.mutedForeground }]}>
                    {entry.time.split(" - ")[0]}
                  </Text>
                  {i < dayEntries.length - 1 && (
                    <View style={[styles.timeLine, { backgroundColor: colors.border }]} />
                  )}
                </View>
                <View style={[styles.entryCard, { backgroundColor: entry.color + "18", borderLeftColor: entry.color }]}>
                  <Text style={[styles.entrySubject, { color: colors.foreground }]}>{entry.subject}</Text>
                  <Text style={[styles.entryTeacher, { color: colors.mutedForeground }]}>
                    {entry.teacher}
                  </Text>
                  <View style={styles.entryBottom}>
                    <Text style={[styles.entryTime, { color: entry.color }]}>{entry.time}</Text>
                    <Text style={[styles.entryRoom, { color: colors.mutedForeground }]}>{entry.room}</Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Weekly Summary */}
        <View style={{ paddingHorizontal: 16, marginTop: 8 }}>
          <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Weekly Summary</Text>
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
              Total classes per week: <Text style={{ fontFamily: "Inter_700Bold", color: colors.foreground }}>{timetable.length}</Text>
            </Text>
            {[...new Set(timetable.map((t) => t.subject))].map((sub) => {
              const count = timetable.filter((t) => t.subject === sub).length;
              const color = timetable.find((t) => t.subject === sub)?.color ?? colors.primary;
              return (
                <View key={sub} style={styles.summaryRow}>
                  <View style={[styles.summaryDot, { backgroundColor: color }]} />
                  <Text style={[styles.summarySubject, { color: colors.foreground }]}>{sub}</Text>
                  <Text style={[styles.summaryCount, { color: colors.mutedForeground }]}>{count}x/week</Text>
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
  title: { fontSize: 26, fontFamily: "Inter_700Bold", marginBottom: 4 },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16 },
  dayBtn: {
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1.5, alignItems: "center",
  },
  dayBtnText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  dayCount: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  entryRow: { flexDirection: "row", marginBottom: 4 },
  timeCol: { width: 60, alignItems: "center", paddingTop: 14 },
  timeText: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
  timeLine: { flex: 1, width: 1.5, marginTop: 4 },
  entryCard: {
    flex: 1, borderRadius: 14, padding: 14, marginLeft: 10, marginBottom: 8,
    borderLeftWidth: 4,
  },
  entrySubject: { fontSize: 15, fontFamily: "Inter_700Bold" },
  entryTeacher: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  entryBottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  entryTime: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  entryRoom: { fontSize: 11, fontFamily: "Inter_400Regular" },
  emptyCard: { borderRadius: 16, padding: 28, alignItems: "center", borderWidth: 1.5, borderStyle: "dashed" },
  emptyText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  summaryTitle: { fontSize: 17, fontFamily: "Inter_700Bold", marginBottom: 10 },
  summaryCard: { borderRadius: 14, padding: 16, gap: 8 },
  summaryText: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 4 },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryDot: { width: 8, height: 8, borderRadius: 4 },
  summarySubject: { flex: 1, fontSize: 13, fontFamily: "Inter_500Medium" },
  summaryCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
