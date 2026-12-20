"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch, ApiError } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import type { ApiResponse, UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isBlocked: boolean;
  refreshUser: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const response = await apiFetch<ApiResponse<UserProfile>>("/api/me");
      if (response?.data) {
        setUser(response.data);
        setIsBlocked(response.data.status === "blocked");
        return response.data;
      }
      setUser(null);
      setIsBlocked(false);
      return null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        setIsBlocked(true);
        setUser(null);
      } else {
        setUser(null);
        setIsBlocked(false);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Always hydrate session from backend on mount so reloads on private routes stay signed in
  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await signOut();
      setUser(null);
      setIsBlocked(false);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isBlocked, refreshUser, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}
