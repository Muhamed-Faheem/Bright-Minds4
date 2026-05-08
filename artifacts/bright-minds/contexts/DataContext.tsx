import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DailyChallenge,
  Homework,
  Quiz,
  SEED_AI_LEARNING,
  SEED_CHALLENGES,
  SEED_HOMEWORK,
  SEED_QUIZZES,
  SEED_STUDENTS,
  SEED_TIMETABLE,
  AILearningCard,
  TimetableEntry,
  WeeklyPlan,
} from "@/data/seedData";

interface DataContextType {
  quizzes: Quiz[];
  homework: Homework[];
  timetable: TimetableEntry[];
  challenges: DailyChallenge[];
  aiCards: AILearningCard[];
  weeklyPlans: WeeklyPlan[];
  leaderboard: typeof SEED_STUDENTS;
  addHomework: (hw: Homework) => void;
  addQuiz: (quiz: Quiz) => void;
  submitHomework: (homeworkId: string, studentId: string, studentName: string, note: string) => void;
  addWeeklyPlan: (plan: WeeklyPlan) => void;
  updateTimetable: (entries: TimetableEntry[]) => void;
  getTodayTimetable: () => TimetableEntry[];
}

const DataContext = createContext<DataContextType | null>(null);

const KEYS = {
  quizzes: "@bm_quizzes",
  homework: "@bm_homework",
  timetable: "@bm_timetable",
  weeklyPlans: "@bm_weekly_plans",
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>(SEED_QUIZZES);
  const [homework, setHomework] = useState<Homework[]>(SEED_HOMEWORK);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(SEED_TIMETABLE);
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [qRaw, hwRaw, ttRaw, wpRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.quizzes),
          AsyncStorage.getItem(KEYS.homework),
          AsyncStorage.getItem(KEYS.timetable),
          AsyncStorage.getItem(KEYS.weeklyPlans),
        ]);
        if (qRaw) setQuizzes(JSON.parse(qRaw));
        if (hwRaw) setHomework(JSON.parse(hwRaw));
        if (ttRaw) setTimetable(JSON.parse(ttRaw));
        if (wpRaw) setWeeklyPlans(JSON.parse(wpRaw));
      } catch (_) {}
    };
    load();
  }, []);

  const persist = async (key: string, value: unknown) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  };

  const addHomework = useCallback((hw: Homework) => {
    setHomework((prev) => {
      const updated = [hw, ...prev];
      persist(KEYS.homework, updated);
      return updated;
    });
  }, []);

  const addQuiz = useCallback((quiz: Quiz) => {
    setQuizzes((prev) => {
      const updated = [quiz, ...prev];
      persist(KEYS.quizzes, updated);
      return updated;
    });
  }, []);

  const submitHomework = useCallback(
    (homeworkId: string, studentId: string, studentName: string, note: string) => {
      setHomework((prev) => {
        const updated = prev.map((hw) => {
          if (hw.id !== homeworkId) return hw;
          const alreadySubmitted = hw.submissions.some((s) => s.studentId === studentId);
          if (alreadySubmitted) return hw;
          return {
            ...hw,
            submissions: [
              ...hw.submissions,
              {
                studentId,
                studentName,
                submittedAt: new Date().toISOString(),
                note,
                completed: true,
              },
            ],
          };
        });
        persist(KEYS.homework, updated);
        return updated;
      });
    },
    []
  );

  const addWeeklyPlan = useCallback((plan: WeeklyPlan) => {
    setWeeklyPlans((prev) => {
      const updated = [plan, ...prev];
      persist(KEYS.weeklyPlans, updated);
      return updated;
    });
  }, []);

  const updateTimetable = useCallback((entries: TimetableEntry[]) => {
    setTimetable(entries);
    persist(KEYS.timetable, entries);
  }, []);

  const getTodayTimetable = useCallback(() => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const today = days[new Date().getDay()];
    const todayEntries = timetable.filter((t) => t.day === today);
    return todayEntries.length > 0 ? todayEntries : timetable.filter((t) => t.day === "Monday");
  }, [timetable]);

  return (
    <DataContext.Provider
      value={{
        quizzes,
        homework,
        timetable,
        challenges: SEED_CHALLENGES,
        aiCards: SEED_AI_LEARNING,
        weeklyPlans,
        leaderboard: SEED_STUDENTS,
        addHomework,
        addQuiz,
        submitHomework,
        addWeeklyPlan,
        updateTimetable,
        getTodayTimetable,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
