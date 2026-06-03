import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppUser, SEED_ADMINS, SEED_PARENTS, SEED_STUDENTS, SEED_TEACHERS } from "@/data/seedData";
import { getApiBase } from "@/utils/api";

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  login: (username: string, password: string, role: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updatePoints: (points: number) => void;
  updateAvatar: (avatar: string) => void;
  updateProfile: (updates: Partial<AppUser>) => void;
  changePassword: (currentPw: string, newPw: string) => Promise<{ success: boolean; message: string }>;
  adminResetPassword: (username: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
  resetAdminToDefault: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);
const STORAGE_KEY = "@bright_minds_user";
const EXTRA_STUDENTS_KEY = "@bm_students";
const EXTRA_TEACHERS_KEY = "@bm_teachers";
const EXTRA_PARENTS_KEY = "@bm_parents";
const OVERRIDES_CACHE_KEY = "@bm_password_overrides";

async function getOverrides(): Promise<Record<string, string>> {
  try {
    const res = await fetch(`${getApiBase()}/password-overrides`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json() as Record<string, string>;
      AsyncStorage.setItem(OVERRIDES_CACHE_KEY, JSON.stringify(data)).catch(() => {});
      return data;
    }
  } catch (_) {}
  try {
    const raw = await AsyncStorage.getItem(OVERRIDES_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

async function setOverride(username: string, password: string): Promise<void> {
  const lower = username.toLowerCase();
  try {
    await fetch(`${getApiBase()}/password-overrides`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: lower, password }),
    });
  } catch (_) {}
  try {
    const raw = await AsyncStorage.getItem(OVERRIDES_CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    cache[lower] = password;
    await AsyncStorage.setItem(OVERRIDES_CACHE_KEY, JSON.stringify(cache));
  } catch (_) {}
}

async function deleteOverride(username: string): Promise<void> {
  const lower = username.toLowerCase();
  try {
    await fetch(`${getApiBase()}/password-overrides/${encodeURIComponent(lower)}`, {
      method: "DELETE",
    });
  } catch (_) {}
  try {
    const raw = await AsyncStorage.getItem(OVERRIDES_CACHE_KEY);
    if (raw) {
      const cache = JSON.parse(raw);
      delete cache[lower];
      await AsyncStorage.setItem(OVERRIDES_CACHE_KEY, JSON.stringify(cache));
    }
  } catch (_) {}
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((val) => { if (val) setUser(JSON.parse(val)); })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string, role: string) => {
    const lower = username.toLowerCase().trim();
    const overrides = await getOverrides();

    const allSeed = [...SEED_STUDENTS, ...SEED_TEACHERS, ...SEED_PARENTS, ...SEED_ADMINS];
    let foundUser: AppUser | undefined = allSeed.find((u) => u.username.toLowerCase() === lower);

    if (!foundUser) {
      try {
        const [stRaw, tcRaw, prRaw] = await Promise.all([
          AsyncStorage.getItem(EXTRA_STUDENTS_KEY),
          AsyncStorage.getItem(EXTRA_TEACHERS_KEY),
          AsyncStorage.getItem(EXTRA_PARENTS_KEY),
        ]);
        const extras = [
          ...(stRaw ? JSON.parse(stRaw) : []),
          ...(tcRaw ? JSON.parse(tcRaw) : []),
          ...(prRaw ? JSON.parse(prRaw) : []),
        ];
        foundUser = extras.find((u: AppUser) => u.username.toLowerCase() === lower);
      } catch (_) {}
    }

    if (!foundUser) return { success: false, message: "Invalid username or password." };

    if (foundUser.role !== role) {
      return { success: false, message: `This account is not a ${role} account. Please select the correct role.` };
    }

    const effectivePassword = overrides[lower] ?? foundUser.password;
    if (effectivePassword !== password) return { success: false, message: "Invalid username or password." };

    setUser(foundUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(foundUser));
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
    const overrides = await getOverrides();
    const lower = user.username.toLowerCase();
    const effectivePassword = overrides[lower] ?? user.password;
    if (effectivePassword !== currentPw) return { success: false, message: "Current password is incorrect." };
    if (newPw.length < 6) return { success: false, message: "New password must be at least 6 characters." };

    await setOverride(lower, newPw);

    const updated = { ...user, password: newPw } as AppUser;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (user.role === "student") {
      try {
        const raw = await AsyncStorage.getItem(EXTRA_STUDENTS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          await AsyncStorage.setItem(EXTRA_STUDENTS_KEY, JSON.stringify(
            arr.map((s: AppUser) => s.username === user.username ? { ...s, password: newPw } : s)
          ));
        }
      } catch (_) {}
    } else if (user.role === "teacher") {
      try {
        const raw = await AsyncStorage.getItem(EXTRA_TEACHERS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          await AsyncStorage.setItem(EXTRA_TEACHERS_KEY, JSON.stringify(
            arr.map((t: AppUser) => t.username === user.username ? { ...t, password: newPw } : t)
          ));
        }
      } catch (_) {}
    }

    setUser(updated);
    return { success: true, message: "Password changed successfully!" };
  }, [user]);

  const adminResetPassword = useCallback(async (username: string, newPassword: string) => {
    if (newPassword.length < 4) return { success: false, message: "Password must be at least 4 characters." };
    const lower = username.toLowerCase();

    await setOverride(lower, newPassword);

    try {
      const [stRaw, tcRaw] = await Promise.all([
        AsyncStorage.getItem(EXTRA_STUDENTS_KEY),
        AsyncStorage.getItem(EXTRA_TEACHERS_KEY),
      ]);
      if (stRaw) {
        const arr = JSON.parse(stRaw);
        const updated = arr.map((s: AppUser) => s.username.toLowerCase() === lower ? { ...s, password: newPassword } : s);
        await AsyncStorage.setItem(EXTRA_STUDENTS_KEY, JSON.stringify(updated));
      }
      if (tcRaw) {
        const arr = JSON.parse(tcRaw);
        const updated = arr.map((t: AppUser) => t.username.toLowerCase() === lower ? { ...t, password: newPassword } : t);
        await AsyncStorage.setItem(EXTRA_TEACHERS_KEY, JSON.stringify(updated));
      }
    } catch (_) {}

    return { success: true, message: `Password reset successfully!` };
  }, []);

  const resetAdminToDefault = useCallback(async () => {
    await deleteOverride("admin");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updatePoints, updateAvatar, updateProfile, changePassword, adminResetPassword, resetAdminToDefault }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
