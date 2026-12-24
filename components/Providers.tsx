"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  getFirebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<AuthUser>;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser>;
  signUpWithEmail: (
    email: string,
    password: string,
    name?: string
  ) => Promise<AuthUser>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within Providers");
  }
  return ctx;
}

interface BackendAuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name?: string | null;
    picture?: string | null;
  };
}

function toAuthUser(u: {
  id: string;
  email: string;
  name?: string | null;
  picture?: string | null;
}): AuthUser {
  return {
    uid: u.id,
    email: u.email,
    displayName: u.name ?? null,
    photoURL: u.picture ?? null,
  };
}

export default function Providers({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initLocalOrFirebase = async () => {
      const localToken = getStoredToken();
      if (localToken) {
        try {
          const me = await apiFetch<{
            id: string;
            email: string;
            name?: string | null;
            picture?: string | null;
          }>("/auth/me");
          if (active) {
            setUser(toAuthUser(me));
            setLoading(false);
          }
          return;
        } catch {
          setStoredToken(null);
        }
      }

      if (!isFirebaseConfigured) {
        if (active) setLoading(false);
        return;
      }

      const auth = getFirebaseAuth();
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (!active) return;
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    };

    let unsub: (() => void) | undefined;
    initLocalOrFirebase().then((fn) => {
      if (typeof fn === "function") unsub = fn;
    });

    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, []);

  const signInWithGoogle = async (): Promise<AuthUser> => {
    if (!isFirebaseConfigured) {
      throw new Error(
        "Google Sign-In requires Firebase config in frontend/.env.local. Use Email & Password below for local testing."
      );
    }
    setStoredToken(null);
    const auth = getFirebaseAuth();
    const cred = await signInWithPopup(auth, googleProvider);
    const u: AuthUser = {
      uid: cred.user.uid,
      email: cred.user.email,
      displayName: cred.user.displayName,
      photoURL: cred.user.photoURL,
    };
    setUser(u);
    return u;
  };

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthUser> => {
    const res = await apiFetch<BackendAuthResponse>("/auth/login", {
      method: "POST",
      requireAuth: false,
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.access_token);
    const u = toAuthUser(res.user);
    setUser(u);
    return u;
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    name?: string
  ): Promise<AuthUser> => {
    const res = await apiFetch<BackendAuthResponse>("/auth/register", {
      method: "POST",
      requireAuth: false,
      body: JSON.stringify({
        name: name?.trim() || email.split("@")[0],
        email,
        password,
      }),
    });
    setStoredToken(res.access_token);
    const u = toAuthUser(res.user);
    setUser(u);
    return u;
  };

  const signOut = async () => {
    setStoredToken(null);
    if (isFirebaseConfigured) {
      const auth = getFirebaseAuth();
      await firebaseSignOut(auth).catch(() => {});
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
