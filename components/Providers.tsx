"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
  v1Fetch,
  type UserProfile,
} from "@/lib/api";

export interface AuthUser {
  uid: string;
  username: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isVerified: boolean;
}

export type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<{ user: AuthUser; verificationToken?: string | null }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  applyAuthResponse: (res: V1AuthResponse) => AuthUser;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within Providers");
  }
  return ctx;
}

interface V1AuthResponse {
  access_token: string;
  refresh_token: string;
  verification_token?: string | null;
  user: {
    id: string;
    username: string;
    full_name: string;
    email: string;
    avatar_url?: string | null;
    is_verified: boolean;
  };
}

function toAuthUser(u: {
  id: string;
  username?: string;
  full_name?: string;
  email: string;
  avatar_url?: string | null;
  is_verified?: boolean;
}): AuthUser {
  return {
    uid: u.id,
    username: u.username || "",
    email: u.email,
    displayName: u.full_name || u.email.split("@")[0],
    photoURL: u.avatar_url ?? null,
    isVerified: Boolean(u.is_verified),
  };
}

export default function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setThemeState] = useState<ThemeMode>("light");

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("cuebase_theme") as ThemeMode | null)
        : null;
    if (saved === "dark" || saved === "light") {
      setThemeState(saved);
      document.documentElement.classList.toggle("dark", saved === "dark");
    }
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("cuebase_theme", mode);
      document.documentElement.classList.toggle("dark", mode === "dark");
    }
  };

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const applyAuthResponse = (res: V1AuthResponse): AuthUser => {
    setStoredTokens(res.access_token, res.refresh_token);
    const u = toAuthUser(res.user);
    setUser(u);
    return u;
  };

  const loadCurrentUser = async () => {
    const token = getStoredToken();
    const refresh = getStoredRefreshToken();
    if (!token && !refresh) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await v1Fetch<UserProfile>("/users/me");
      setUser(toAuthUser(me));
    } catch {
      setStoredTokens(null, null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const res = await v1Fetch<V1AuthResponse>("/auth/login", {
      method: "POST",
      requireAuth: false,
      body: JSON.stringify({ email, password }),
    });
    setStoredTokens(res.access_token, res.refresh_token);
    const u = toAuthUser(res.user);
    setUser(u);
    return u;
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName?: string
  ): Promise<{ user: AuthUser; verificationToken?: string | null }> => {
    const res = await v1Fetch<V1AuthResponse>("/auth/register", {
      method: "POST",
      requireAuth: false,
      body: JSON.stringify({
        full_name: fullName?.trim() || email.split("@")[0],
        email,
        password,
      }),
    });
    setStoredTokens(res.access_token, res.refresh_token);
    const u = toAuthUser(res.user);
    setUser(u);
    return { user: u, verificationToken: res.verification_token };
  };

  const signOut = async () => {
    const refresh = getStoredRefreshToken();
    if (refresh) {
      await v1Fetch("/auth/logout", {
        method: "POST",
        requireAuth: false,
        body: JSON.stringify({ refresh_token: refresh }),
      }).catch(() => {});
    }
    setStoredTokens(null, null);
    setUser(null);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      <AuthContext.Provider
        value={{
          user,
          loading,
          signInWithEmail,
          signUpWithEmail,
          signOut,
          refreshUser: loadCurrentUser,
          applyAuthResponse,
        }}
      >
        {children}
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}
