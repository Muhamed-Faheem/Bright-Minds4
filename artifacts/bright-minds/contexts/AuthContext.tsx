import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppUser, SEED_ADMINS, SEED_PARENTS, SEED_STUDENTS, SEED_TEACHERS } from "@/data/seedData";

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updatePoints: (points: number) => void;
  updateAvatar: (avatar: string) => void;
  updateProfile: (updates: Partial<AppUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);
const STORAGE_KEY = "@bright_minds_user";
const EXTRA_USERS_KEY = "@bm_students";
const EXTRA_TEACHERS_KEY = "@bm_teachers";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((val) => { if (val) setUser(JSON.parse(val)); })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const lower = username.toLowerCase().trim();
    const allSeed = [...SEED_STUDENTS, ...SEED_TEACHERS, ...SEED_PARENTS, ...SEED_ADMINS];
    let found: AppUser | undefined = allSeed.find((u) => u.username.toLowerCase() === lower && u.password === password);

    if (!found) {
      try {
        const [stRaw, tcRaw] = await Promise.all([
          AsyncStorage.getItem(EXTRA_USERS_KEY),
          AsyncStorage.getItem(EXTRA_TEACHERS_KEY),
        ]);
        const extraStudents = stRaw ? JSON.parse(stRaw) : [];
        const extraTeachers = tcRaw ? JSON.parse(tcRaw) : [];
        const extraUsers = [...extraStudents, ...extraTeachers];
        found = extraUsers.find((u: AppUser) => u.username.toLowerCase() === lower && u.password === password);
      } catch (_) {}
    }

    if (!found) return { success: false, message: "Invalid username or password." };
    setUser(found);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(found));
    return { success: true, message: "Welcome!" };
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const updatePoints = useCallback((newPoints: number) => {
    setUser((prev) => {
      if (!prev || prev.role !== "student") return prev;
      const updated = { ...prev, points: newPoints };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const updateAvatar = useCallback((avatar: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, avatar };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<AppUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates } as AppUser;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updatePoints, updateAvatar, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
