import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DailyChallenge, Homework, Quiz, RegistrationRequest, Student, Teacher,
  SEED_AI_LEARNING, SEED_CHALLENGES, SEED_HOMEWORK, SEED_QUIZZES,
  SEED_STUDENTS, SEED_TEACHERS, SEED_TIMETABLE, AILearningCard, TimetableEntry, WeeklyPlan,
} from "@/data/seedData";

interface DataContextType {
  quizzes: Quiz[];
  homework: Homework[];
  timetable: TimetableEntry[];
  challenges: DailyChallenge[];
  aiCards: AILearningCard[];
  weeklyPlans: WeeklyPlan[];
  students: Student[];
  teachers: Teacher[];
  registrations: RegistrationRequest[];
  leaderboard: Student[];
  addHomework: (hw: Homework) => void;
  removeHomework: (id: string) => void;
  addQuiz: (quiz: Quiz) => void;
  removeQuiz: (id: string) => void;
  updateQuiz: (quiz: Quiz) => void;
  submitHomework: (homeworkId: string, studentId: string, studentName: string, note: string) => void;
  addWeeklyPlan: (plan: WeeklyPlan) => void;
  updateTimetable: (entries: TimetableEntry[]) => void;
  getTodayTimetable: () => TimetableEntry[];
  addStudent: (student: Student) => void;
  removeStudent: (id: string) => void;
  updateStudent: (student: Student) => void;
  addTeacher: (teacher: Teacher) => void;
  removeTeacher: (id: string) => void;
  updateTeacher: (teacher: Teacher) => void;
  addRegistration: (req: RegistrationRequest) => void;
  approveRegistration: (id: string) => void;
  rejectRegistration: (id: string) => void;
}

const DataContext = createContext<DataContextType | null>(null);

const KEYS = {
  quizzes: "@bm_quizzes",
  homework: "@bm_homework",
  timetable: "@bm_timetable",
  weeklyPlans: "@bm_weekly_plans",
  students: "@bm_students",
  teachers: "@bm_teachers",
  registrations: "@bm_registrations",
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>(SEED_QUIZZES);
  const [homework, setHomework] = useState<Homework[]>(SEED_HOMEWORK);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(SEED_TIMETABLE);
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>([]);
  const [students, setStudents] = useState<Student[]>(SEED_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(SEED_TEACHERS);
  const [registrations, setRegistrations] = useState<RegistrationRequest[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [qRaw, hwRaw, ttRaw, wpRaw, stRaw, tcRaw, regRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.quizzes),
          AsyncStorage.getItem(KEYS.homework),
          AsyncStorage.getItem(KEYS.timetable),
          AsyncStorage.getItem(KEYS.weeklyPlans),
          AsyncStorage.getItem(KEYS.students),
          AsyncStorage.getItem(KEYS.teachers),
          AsyncStorage.getItem(KEYS.registrations),
        ]);
        if (qRaw) setQuizzes(JSON.parse(qRaw));
        if (hwRaw) setHomework(JSON.parse(hwRaw));
        if (ttRaw) setTimetable(JSON.parse(ttRaw));
        if (wpRaw) setWeeklyPlans(JSON.parse(wpRaw));
        if (stRaw) setStudents(JSON.parse(stRaw));
        if (tcRaw) setTeachers(JSON.parse(tcRaw));
        if (regRaw) setRegistrations(JSON.parse(regRaw));
      } catch (_) {}
    };
    load();
  }, []);

  const persist = async (key: string, value: unknown) => {
    try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  };

  const addHomework = useCallback((hw: Homework) => {
    setHomework((prev) => { const u = [hw, ...prev]; persist(KEYS.homework, u); return u; });
  }, []);

  const removeHomework = useCallback((id: string) => {
    setHomework((prev) => { const u = prev.filter((h) => h.id !== id); persist(KEYS.homework, u); return u; });
  }, []);

  const addQuiz = useCallback((quiz: Quiz) => {
    setQuizzes((prev) => { const u = [quiz, ...prev]; persist(KEYS.quizzes, u); return u; });
  }, []);

  const removeQuiz = useCallback((id: string) => {
    setQuizzes((prev) => { const u = prev.filter((q) => q.id !== id); persist(KEYS.quizzes, u); return u; });
  }, []);

  const updateQuiz = useCallback((quiz: Quiz) => {
    setQuizzes((prev) => { const u = prev.map((q) => q.id === quiz.id ? quiz : q); persist(KEYS.quizzes, u); return u; });
  }, []);

  const submitHomework = useCallback((homeworkId: string, studentId: string, studentName: string, note: string) => {
    setHomework((prev) => {
      const updated = prev.map((hw) => {
        if (hw.id !== homeworkId) return hw;
        if (hw.submissions.some((s) => s.studentId === studentId)) return hw;
        return { ...hw, submissions: [...hw.submissions, { studentId, studentName, submittedAt: new Date().toISOString(), note, completed: true }] };
      });
      persist(KEYS.homework, updated);
      return updated;
    });
  }, []);

  const addWeeklyPlan = useCallback((plan: WeeklyPlan) => {
    setWeeklyPlans((prev) => { const u = [plan, ...prev]; persist(KEYS.weeklyPlans, u); return u; });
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

  const addStudent = useCallback((student: Student) => {
    setStudents((prev) => { const u = [...prev, student]; persist(KEYS.students, u); return u; });
  }, []);

  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => { const u = prev.filter((s) => s.id !== id); persist(KEYS.students, u); return u; });
  }, []);

  const updateStudent = useCallback((student: Student) => {
    setStudents((prev) => { const u = prev.map((s) => s.id === student.id ? student : s); persist(KEYS.students, u); return u; });
  }, []);

  const addTeacher = useCallback((teacher: Teacher) => {
    setTeachers((prev) => { const u = [...prev, teacher]; persist(KEYS.teachers, u); return u; });
  }, []);

  const removeTeacher = useCallback((id: string) => {
    setTeachers((prev) => { const u = prev.filter((t) => t.id !== id); persist(KEYS.teachers, u); return u; });
  }, []);

  const updateTeacher = useCallback((teacher: Teacher) => {
    setTeachers((prev) => { const u = prev.map((t) => t.id === teacher.id ? teacher : t); persist(KEYS.teachers, u); return u; });
  }, []);

  const addRegistration = useCallback((req: RegistrationRequest) => {
    setRegistrations((prev) => { const u = [req, ...prev]; persist(KEYS.registrations, u); return u; });
  }, []);

  const approveRegistration = useCallback((id: string) => {
    setRegistrations((prev) => {
      const req = prev.find((r) => r.id === id);
      if (!req) return prev;
      const updated = prev.map((r) => r.id === id ? { ...r, status: "approved" as const } : r);
      persist(KEYS.registrations, updated);
      if (req.role === "student") {
        const newStudent: Student = {
          id: `s_${id}`, name: req.name, username: req.username, password: req.password,
          role: "student", grade: req.grade ?? "4", class: req.class ?? "4S",
          isIslamic: req.isIslamic ?? false, points: 0, avatar: "🧑",
          badges: [], rank: 99, approved: true,
        };
        setStudents((sPrev) => { const u = [...sPrev, newStudent]; persist(KEYS.students, u); return u; });
      } else if (req.role === "teacher") {
        const newTeacher: Teacher = {
          id: `t_${id}`, name: req.name, username: req.username, password: req.password,
          role: "teacher", subject: req.subject ?? "Mathematics", class: req.class ?? "4S",
          avatar: "👩‍🏫", approved: true,
        };
        setTeachers((tPrev) => { const u = [...tPrev, newTeacher]; persist(KEYS.teachers, u); return u; });
      }
      return updated;
    });
  }, []);

  const rejectRegistration = useCallback((id: string) => {
    setRegistrations((prev) => {
      const u = prev.map((r) => r.id === id ? { ...r, status: "rejected" as const } : r);
      persist(KEYS.registrations, u);
      return u;
    });
  }, []);

  const leaderboard = [...students].sort((a, b) => b.points - a.points).map((s, i) => ({ ...s, rank: i + 1 }));

  return (
    <DataContext.Provider value={{
      quizzes, homework, timetable, challenges: SEED_CHALLENGES, aiCards: SEED_AI_LEARNING,
      weeklyPlans, students, teachers, registrations, leaderboard,
      addHomework, removeHomework, addQuiz, removeQuiz, updateQuiz, submitHomework,
      addWeeklyPlan, updateTimetable, getTodayTimetable,
      addStudent, removeStudent, updateStudent,
      addTeacher, removeTeacher, updateTeacher,
      addRegistration, approveRegistration, rejectRegistration,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
