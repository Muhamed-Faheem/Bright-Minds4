import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DailyChallenge, Homework, Quiz, RegistrationRequest, Student, Teacher, Parent,
  SEED_AI_LEARNING, SEED_CHALLENGES, SEED_HOMEWORK, SEED_QUIZZES,
  SEED_STUDENTS, SEED_TEACHERS, SEED_PARENTS, SEED_TIMETABLE, AILearningCard, TimetableEntry, WeeklyPlan,
  ClassWeeklyPlanner,
  getDailyChallenges,
} from "@/data/seedData";
import { SEED_AI_LESSONS, AILesson, GRADE_STRUCTURE, GradeConfig } from "@/data/aiLessons";
import { getApiBase } from "@/utils/api";

export interface QuizResult {
  quizId: string;
  studentId: string;
  score: number;
  total: number;
  completedAt: string;
}

interface CompletedLesson {
  lessonId: string;
  completedAt: string;
  xp: number;
}

interface DataContextType {
  quizzes: Quiz[];
  homework: Homework[];
  timetable: TimetableEntry[];
  challenges: DailyChallenge[];
  todayChallenges: DailyChallenge[];
  completedChallengeIds: string[];
  aiCards: AILearningCard[];
  aiLessons: AILesson[];
  weeklyPlans: WeeklyPlan[];
  planners: ClassWeeklyPlanner[];
  students: Student[];
  teachers: Teacher[];
  parents: Parent[];
  registrations: RegistrationRequest[];
  leaderboard: Student[];
  completedLessons: string[];
  lessonStreak: number;
  quizResults: QuizResult[];
  grades: GradeConfig[];
  customSubjects: string[];
  unlockedLocations: string[];
  unlockLocation: (locationId: string) => void;
  completeChallenge: (id: string) => void;
  addHomework: (hw: Homework) => void;
  updateHomework: (hw: Homework) => void;
  removeHomework: (id: string) => void;
  addQuiz: (quiz: Quiz) => void;
  removeQuiz: (id: string) => void;
  updateQuiz: (quiz: Quiz) => void;
  submitHomework: (homeworkId: string, studentId: string, studentName: string, note: string) => void;
  addWeeklyPlan: (plan: WeeklyPlan) => void;
  addPlanner: (planner: ClassWeeklyPlanner) => void;
  updatePlanner: (planner: ClassWeeklyPlanner) => void;
  removePlanner: (id: string) => void;
  updateTimetable: (entries: TimetableEntry[]) => void;
  getTodayTimetable: () => TimetableEntry[];
  addStudent: (student: Student) => void;
  removeStudent: (id: string) => void;
  updateStudent: (student: Student) => void;
  addTeacher: (teacher: Teacher) => void;
  removeTeacher: (id: string) => void;
  updateTeacher: (teacher: Teacher) => void;
  addParent: (parent: Parent) => void;
  removeParent: (id: string) => void;
  updateParent: (parent: Parent) => void;
  addRegistration: (req: RegistrationRequest) => void;
  approveRegistration: (id: string) => void;
  rejectRegistration: (id: string) => void;
  addCompletedLesson: (lessonId: string, xp: number) => void;
  addQuizResult: (result: QuizResult) => void;
  getWeakSubject: (studentId: string) => string;
  addGrade: (grade: GradeConfig) => void;
  updateGrade: (grade: GradeConfig) => void;
  removeGrade: (gradeId: string) => void;
  addCustomSubject: (subject: string) => void;
}

const DataContext = createContext<DataContextType | null>(null);

const KEYS = {
  quizzes: "@bm_quizzes",
  homework: "@bm_homework",
  timetable: "@bm_timetable",
  weeklyPlans: "@bm_weekly_plans",
  students: "@bm_students",
  teachers: "@bm_teachers",
  parents: "@bm_parents",
  registrations: "@bm_registrations",
  completedLessons: "@bm_completed_lessons",
  lessonStreak: "@bm_lesson_streak",
  quizResults: "@bm_quiz_results",
  planners: "@bm_planners",
  grades: "@bm_grades",
  customSubjects: "@bm_custom_subjects",
  unlockedLocations: "@bm_unlocked_locations",
  dailyChallenges: "@bm_daily_challenge_completions",
};

function todayDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

async function loadShared<T>(collection: string, cacheKey: string, fallback: T[]): Promise<{ data: T[]; isNew: boolean }> {
  try {
    const res = await fetch(`${getApiBase()}/data/${collection}`, { cache: "no-store" });
    if (res.ok) {
      const apiData = await res.json() as T[];
      AsyncStorage.setItem(cacheKey, JSON.stringify(apiData)).catch(() => {});
      return { data: apiData, isNew: false };
    }
    if (res.status === 404) {
      const cached = await AsyncStorage.getItem(cacheKey).catch(() => null);
      if (cached) {
        const local = JSON.parse(cached) as T[];
        return { data: local, isNew: true };
      }
      return { data: fallback, isNew: true };
    }
  } catch (_) {}
  try {
    const raw = await AsyncStorage.getItem(cacheKey);
    if (raw) return { data: JSON.parse(raw) as T[], isNew: false };
  } catch (_) {}
  return { data: fallback, isNew: false };
}

function pushToApi(collection: string, data: unknown[]) {
  fetch(`${getApiBase()}/data/${collection}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  }).catch(() => {});
}

function persistShared<T>(collection: string, cacheKey: string, data: T[]) {
  AsyncStorage.setItem(cacheKey, JSON.stringify(data)).catch(() => {});
  pushToApi(collection, data as unknown[]);
  if (cacheKey === KEYS.students || cacheKey === KEYS.teachers) {
    AsyncStorage.setItem(cacheKey, JSON.stringify(data)).catch(() => {});
  }
}

function persistLocal(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [quizzes, setQuizzes] = useState<Quiz[]>(SEED_QUIZZES);
  const [homework, setHomework] = useState<Homework[]>(SEED_HOMEWORK);
  const [timetable, setTimetable] = useState<TimetableEntry[]>(SEED_TIMETABLE);
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyPlan[]>([]);
  const [planners, setPlanners] = useState<ClassWeeklyPlanner[]>([]);
  const [students, setStudents] = useState<Student[]>(SEED_STUDENTS);
  const [teachers, setTeachers] = useState<Teacher[]>(SEED_TEACHERS);
  const [parents, setParents] = useState<Parent[]>(SEED_PARENTS);
  const [registrations, setRegistrations] = useState<RegistrationRequest[]>([]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [lessonStreak, setLessonStreak] = useState(0);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [grades, setGrades] = useState<GradeConfig[]>(GRADE_STRUCTURE);
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);
  const [unlockedLocations, setUnlockedLocations] = useState<string[]>(["maths-kingdom"]);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([]);
  const todayChallenges = getDailyChallenges(3);

  useEffect(() => {
    const load = async () => {
      try {
        const [
          { data: q, isNew: qNew },
          { data: hw, isNew: hwNew },
          { data: tt, isNew: ttNew },
          { data: wp, isNew: wpNew },
          { data: pl, isNew: plNew },
          { data: st, isNew: stNew },
          { data: tc, isNew: tcNew },
          { data: pr, isNew: prNew },
          { data: reg, isNew: regNew },
          { data: gr, isNew: grNew },
          { data: cs, isNew: csNew },
        ] = await Promise.all([
          loadShared<Quiz>("quizzes", KEYS.quizzes, SEED_QUIZZES),
          loadShared<Homework>("homework", KEYS.homework, SEED_HOMEWORK),
          loadShared<TimetableEntry>("timetable", KEYS.timetable, SEED_TIMETABLE),
          loadShared<WeeklyPlan>("weeklyPlans", KEYS.weeklyPlans, []),
          loadShared<ClassWeeklyPlanner>("planners", KEYS.planners, []),
          loadShared<Student>("students", KEYS.students, SEED_STUDENTS),
          loadShared<Teacher>("teachers", KEYS.teachers, SEED_TEACHERS),
          loadShared<Parent>("parents", KEYS.parents, SEED_PARENTS),
          loadShared<RegistrationRequest>("registrations", KEYS.registrations, []),
          loadShared<GradeConfig>("grades", KEYS.grades, GRADE_STRUCTURE),
          loadShared<string>("customSubjects", KEYS.customSubjects, []),
        ]);

        setQuizzes(q); if (qNew) pushToApi("quizzes", q as unknown[]);
        setHomework(hw); if (hwNew) pushToApi("homework", hw as unknown[]);
        setTimetable(tt); if (ttNew) pushToApi("timetable", tt as unknown[]);
        setWeeklyPlans(wp); if (wpNew) pushToApi("weeklyPlans", wp as unknown[]);
        setPlanners(pl); if (plNew) pushToApi("planners", pl as unknown[]);
        setStudents(st); if (stNew) pushToApi("students", st as unknown[]);
        setTeachers(tc); if (tcNew) pushToApi("teachers", tc as unknown[]);
        setParents(pr); if (prNew) pushToApi("parents", pr as unknown[]);
        setRegistrations(reg); if (regNew) pushToApi("registrations", reg as unknown[]);
        setGrades(gr); if (grNew) pushToApi("grades", gr as unknown[]);
        setCustomSubjects(cs as string[]); if (csNew) pushToApi("customSubjects", cs as unknown[]);

        const [clRaw, lsRaw, qrRaw, ulRaw, dcRaw] = await Promise.all([
          AsyncStorage.getItem(KEYS.completedLessons),
          AsyncStorage.getItem(KEYS.lessonStreak),
          AsyncStorage.getItem(KEYS.quizResults),
          AsyncStorage.getItem(KEYS.unlockedLocations),
          AsyncStorage.getItem(KEYS.dailyChallenges),
        ]);
        if (clRaw) {
          const cls: CompletedLesson[] = JSON.parse(clRaw);
          setCompletedLessons(cls.map((c) => c.lessonId));
        }
        if (lsRaw) setLessonStreak(JSON.parse(lsRaw));
        if (qrRaw) setQuizResults(JSON.parse(qrRaw));
        if (ulRaw) setUnlockedLocations(JSON.parse(ulRaw));
        if (dcRaw) {
          const stored: { date: string; ids: string[] } = JSON.parse(dcRaw);
          if (stored.date === todayDateStr()) setCompletedChallengeIds(stored.ids);
        }
      } catch (_) {}
    };
    load();
  }, []);

  const addHomework = useCallback((hw: Homework) => {
    setHomework((prev) => { const u = [hw, ...prev]; persistShared("homework", KEYS.homework, u); return u; });
  }, []);
  const updateHomework = useCallback((hw: Homework) => {
    setHomework((prev) => { const u = prev.map((h) => h.id === hw.id ? hw : h); persistShared("homework", KEYS.homework, u); return u; });
  }, []);
  const removeHomework = useCallback((id: string) => {
    setHomework((prev) => { const u = prev.filter((h) => h.id !== id); persistShared("homework", KEYS.homework, u); return u; });
  }, []);
  const addQuiz = useCallback((quiz: Quiz) => {
    setQuizzes((prev) => { const u = [quiz, ...prev]; persistShared("quizzes", KEYS.quizzes, u); return u; });
  }, []);
  const removeQuiz = useCallback((id: string) => {
    setQuizzes((prev) => { const u = prev.filter((q) => q.id !== id); persistShared("quizzes", KEYS.quizzes, u); return u; });
  }, []);
  const updateQuiz = useCallback((quiz: Quiz) => {
    setQuizzes((prev) => { const u = prev.map((q) => q.id === quiz.id ? quiz : q); persistShared("quizzes", KEYS.quizzes, u); return u; });
  }, []);
  const submitHomework = useCallback((homeworkId: string, studentId: string, studentName: string, note: string) => {
    setHomework((prev) => {
      const updated = prev.map((hw) => {
        if (hw.id !== homeworkId || hw.submissions.some((s) => s.studentId === studentId)) return hw;
        return { ...hw, submissions: [...hw.submissions, { studentId, studentName, submittedAt: new Date().toISOString(), note, completed: true }] };
      });
      persistShared("homework", KEYS.homework, updated);
      return updated;
    });
  }, []);
  const addWeeklyPlan = useCallback((plan: WeeklyPlan) => {
    setWeeklyPlans((prev) => { const u = [plan, ...prev]; persistShared("weeklyPlans", KEYS.weeklyPlans, u); return u; });
  }, []);
  const addPlanner = useCallback((planner: ClassWeeklyPlanner) => {
    setPlanners((prev) => { const u = [planner, ...prev]; persistShared("planners", KEYS.planners, u); return u; });
  }, []);
  const updatePlanner = useCallback((planner: ClassWeeklyPlanner) => {
    setPlanners((prev) => { const u = prev.map((p) => p.id === planner.id ? planner : p); persistShared("planners", KEYS.planners, u); return u; });
  }, []);
  const removePlanner = useCallback((id: string) => {
    setPlanners((prev) => { const u = prev.filter((p) => p.id !== id); persistShared("planners", KEYS.planners, u); return u; });
  }, []);
  const updateTimetable = useCallback((entries: TimetableEntry[]) => {
    setTimetable(entries); persistShared("timetable", KEYS.timetable, entries);
  }, []);
  const getTodayTimetable = useCallback(() => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const today = days[new Date().getDay()];
    const todayEntries = timetable.filter((t) => t.day === today);
    return todayEntries.length > 0 ? todayEntries : timetable.filter((t) => t.day === "Monday");
  }, [timetable]);

  const addStudent = useCallback((student: Student) => {
    setStudents((prev) => { const u = [...prev, student]; persistShared("students", KEYS.students, u); return u; });
  }, []);
  const removeStudent = useCallback((id: string) => {
    setStudents((prev) => { const u = prev.filter((s) => s.id !== id); persistShared("students", KEYS.students, u); return u; });
  }, []);
  const updateStudent = useCallback((student: Student) => {
    setStudents((prev) => { const u = prev.map((s) => s.id === student.id ? student : s); persistShared("students", KEYS.students, u); return u; });
  }, []);
  const addTeacher = useCallback((teacher: Teacher) => {
    setTeachers((prev) => { const u = [...prev, teacher]; persistShared("teachers", KEYS.teachers, u); return u; });
  }, []);
  const removeTeacher = useCallback((id: string) => {
    setTeachers((prev) => { const u = prev.filter((t) => t.id !== id); persistShared("teachers", KEYS.teachers, u); return u; });
  }, []);
  const updateTeacher = useCallback((teacher: Teacher) => {
    setTeachers((prev) => { const u = prev.map((t) => t.id === teacher.id ? teacher : t); persistShared("teachers", KEYS.teachers, u); return u; });
  }, []);
  const addParent = useCallback((parent: Parent) => {
    setParents((prev) => { const u = [...prev, parent]; persistShared("parents", KEYS.parents, u); return u; });
  }, []);
  const removeParent = useCallback((id: string) => {
    setParents((prev) => { const u = prev.filter((p) => p.id !== id); persistShared("parents", KEYS.parents, u); return u; });
  }, []);
  const updateParent = useCallback((parent: Parent) => {
    setParents((prev) => { const u = prev.map((p) => p.id === parent.id ? parent : p); persistShared("parents", KEYS.parents, u); return u; });
  }, []);
  const addRegistration = useCallback((req: RegistrationRequest) => {
    setRegistrations((prev) => { const u = [req, ...prev]; persistShared("registrations", KEYS.registrations, u); return u; });
  }, []);
  const approveRegistration = useCallback((id: string) => {
    setRegistrations((prev) => {
      const req = prev.find((r) => r.id === id);
      if (!req) return prev;
      const updated = prev.map((r) => r.id === id ? { ...r, status: "approved" as const } : r);
      persistShared("registrations", KEYS.registrations, updated);
      if (req.role === "student") {
        const newStudent: Student = {
          id: `s_${id}`, name: req.name, username: req.username, password: req.password,
          role: "student", grade: req.grade ?? "4", class: req.class ?? "4S",
          isIslamic: req.isIslamic ?? false, points: 0, avatar: "🧑", badges: [], rank: 99, approved: true,
        };
        setStudents((sPrev) => { const u = [...sPrev, newStudent]; persistShared("students", KEYS.students, u); return u; });
      } else {
        const newTeacher: Teacher = {
          id: `t_${id}`, name: req.name, username: req.username, password: req.password,
          role: "teacher", subject: req.subject ?? "Mathematics", class: req.class ?? "4S",
          avatar: "👩‍🏫", approved: true,
        };
        setTeachers((tPrev) => { const u = [...tPrev, newTeacher]; persistShared("teachers", KEYS.teachers, u); return u; });
      }
      return updated;
    });
  }, []);
  const rejectRegistration = useCallback((id: string) => {
    setRegistrations((prev) => { const u = prev.map((r) => r.id === id ? { ...r, status: "rejected" as const } : r); persistShared("registrations", KEYS.registrations, u); return u; });
  }, []);

  const addCompletedLesson = useCallback((lessonId: string, xp: number) => {
    setCompletedLessons((prev) => {
      if (prev.includes(lessonId)) return prev;
      const updated = [...prev, lessonId];
      const clData: CompletedLesson[] = updated.map((lid) => ({ lessonId: lid, completedAt: new Date().toISOString(), xp }));
      persistLocal(KEYS.completedLessons, clData);
      return updated;
    });
    setLessonStreak((prev) => {
      const newStreak = prev + 1;
      persistLocal(KEYS.lessonStreak, newStreak);
      return newStreak;
    });
  }, []);

  const addQuizResult = useCallback((result: QuizResult) => {
    setQuizResults((prev) => { const u = [...prev, result]; persistLocal(KEYS.quizResults, u); return u; });
  }, []);

  const getWeakSubject = useCallback((studentId: string) => {
    const subjects = ["Mathematics", "Science", "English", "GK"];
    const scores = subjects.map((sub) => {
      const results = quizResults.filter((r) => r.studentId === studentId);
      const subResults = results.filter((r) => quizzes.find((q) => q.id === r.quizId)?.subject === sub);
      if (subResults.length === 0) return { subject: sub, avg: 0 };
      const avg = subResults.reduce((a, b) => a + (b.score / b.total), 0) / subResults.length;
      return { subject: sub, avg };
    });
    const weakest = scores.sort((a, b) => a.avg - b.avg)[0];
    return weakest?.subject ?? "Mathematics";
  }, [quizResults, quizzes]);

  const addGrade = useCallback((grade: GradeConfig) => {
    setGrades((prev) => {
      if (prev.some((g) => g.grade === grade.grade)) return prev;
      const u = [...prev, grade].sort((a, b) => parseInt(a.grade) - parseInt(b.grade));
      persistShared("grades", KEYS.grades, u);
      return u;
    });
  }, []);

  const updateGrade = useCallback((grade: GradeConfig) => {
    setGrades((prev) => {
      const u = prev.map((g) => g.grade === grade.grade ? grade : g);
      persistShared("grades", KEYS.grades, u);
      return u;
    });
  }, []);

  const removeGrade = useCallback((gradeId: string) => {
    setGrades((prev) => {
      const u = prev.filter((g) => g.grade !== gradeId);
      persistShared("grades", KEYS.grades, u);
      return u;
    });
  }, []);

  const addCustomSubject = useCallback((subject: string) => {
    const trimmed = subject.trim();
    if (!trimmed) return;
    setCustomSubjects((prev) => {
      if (prev.includes(trimmed)) return prev;
      const u = [...prev, trimmed];
      persistShared("customSubjects", KEYS.customSubjects, u);
      return u;
    });
  }, []);

  const unlockLocation = useCallback((locationId: string) => {
    setUnlockedLocations((prev) => {
      if (prev.includes(locationId)) return prev;
      const u = [...prev, locationId];
      persistLocal(KEYS.unlockedLocations, u);
      return u;
    });
  }, []);

  const completeChallenge = useCallback((id: string) => {
    setCompletedChallengeIds((prev) => {
      if (prev.includes(id)) return prev;
      const u = [...prev, id];
      persistLocal(KEYS.dailyChallenges, { date: todayDateStr(), ids: u });
      return u;
    });
  }, []);

  const leaderboard = [...students].sort((a, b) => b.points - a.points).map((s, i) => ({ ...s, rank: i + 1 }));

  return (
    <DataContext.Provider value={{
      quizzes, homework, timetable, challenges: SEED_CHALLENGES, todayChallenges, completedChallengeIds,
      aiCards: SEED_AI_LEARNING, aiLessons: SEED_AI_LESSONS, weeklyPlans, planners, students, teachers, parents,
      registrations, leaderboard, completedLessons, lessonStreak, quizResults, grades,
      customSubjects, unlockedLocations,
      addHomework, updateHomework, removeHomework, addQuiz, removeQuiz, updateQuiz, submitHomework,
      addWeeklyPlan, addPlanner, updatePlanner, removePlanner, updateTimetable, getTodayTimetable,
      addStudent, removeStudent, updateStudent,
      addTeacher, removeTeacher, updateTeacher,
      addParent, removeParent, updateParent,
      addRegistration, approveRegistration, rejectRegistration,
      addCompletedLesson, addQuizResult, getWeakSubject, addGrade, updateGrade, removeGrade, addCustomSubject,
      unlockLocation, completeChallenge,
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
