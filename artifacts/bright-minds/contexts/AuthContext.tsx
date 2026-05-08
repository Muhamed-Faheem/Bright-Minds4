import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppUser, SEED_PARENTS, SEED_STUDENTS, SEED_TEACHERS } from "@/data/seedData";

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updatePoints: (points: number) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = "@bright_minds_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((val) => {
        if (val) setUser(JSON.parse(val));
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const allUsers = [...SEED_STUDENTS, ...SEED_TEACHERS, ...SEED_PARENTS];
    const found = allUsers.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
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

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updatePoints }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
