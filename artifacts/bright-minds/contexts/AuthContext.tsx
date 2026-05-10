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
  changePassword: (currentPw: string, newPw: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | null>(null);
const STORAGE_KEY = "@bright_minds_user";
const EXTRA_STUDENTS_KEY = "@bm_students";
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
          AsyncStorage.getItem(EXTRA_STUDENTS_KEY),
          AsyncStorage.getItem(EXTRA_TEACHERS_KEY),
        ]);
        const extras = [...(stRaw ? JSON.parse(stRaw) : []), ...(tcRaw ? JSON.parse(tcRaw) : [])];
        found = extras.find((u: AppUser) => u.username.toLowerCase() === lower && u.password === password);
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

  const changePassword = useCallback(async (currentPw: string, newPw: string) => {
    if (!user) return { success: false, message: "Not logged in." };
    if (user.password !== currentPw) return { success: false, message: "Current password is incorrect." };
    if (newPw.length < 6) return { success: false, message: "New password must be at least 6 characters." };
    const updated = { ...user, password: newPw } as AppUser;

    // Update in AsyncStorage user session
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    // Also update in the dynamic stores if this is a dynamic user
    if (user.role === "student") {
      try {
        const raw = await AsyncStorage.getItem(EXTRA_STUDENTS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          const updArr = arr.map((s: AppUser) => s.username === user.username ? { ...s, password: newPw } : s);
          await AsyncStorage.setItem(EXTRA_STUDENTS_KEY, JSON.stringify(updArr));
        }
      } catch (_) {}
    } else if (user.role === "teacher") {
      try {
        const raw = await AsyncStorage.getItem(EXTRA_TEACHERS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          const updArr = arr.map((t: AppUser) => t.username === user.username ? { ...t, password: newPw } : t);
          await AsyncStorage.setItem(EXTRA_TEACHERS_KEY, JSON.stringify(updArr));
        }
      } catch (_) {}
    }
    setUser(updated);
    return { success: true, message: "Password changed successfully!" };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updatePoints, updateAvatar, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
