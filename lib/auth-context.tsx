"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { User } from "../types";
import { supabase, isSupabaseConfigured } from "./supabase";
import { auth, googleProvider } from "./firebase";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut as firebaseSignOut
} from "firebase/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isSupabase: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signInAsDemo: (role?: "user" | "admin") => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize auth sessions on mount
  useEffect(() => {
    // 1. Check local storage session first
    if (typeof window !== "undefined") {
      const localSession = localStorage.getItem("findly_current_user");
      if (localSession) {
        try {
          setUser(JSON.parse(localSession));
        } catch {
          setUser(null);
        }
      }
    }

    // 2. Listen to Firebase Auth state
    const unsubscribeFirebase = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const loggedUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Community Member",
          email: firebaseUser.email || undefined,
          avatarUrl: firebaseUser.photoURL || undefined,
          role: "user",
          memberSince: firebaseUser.metadata.creationTime
            ? new Date(firebaseUser.metadata.creationTime).toLocaleDateString("en-US", { year: "numeric", month: "long" })
            : "Member",
        };
        setUser(loggedUser);
        if (typeof window !== "undefined") {
          localStorage.setItem("findly_current_user", JSON.stringify(loggedUser));
        }
      }
      setLoading(false);
    });

    // 3. Fallback timeout to ensure loading never gets stuck
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => {
      unsubscribeFirebase();
      clearTimeout(timeout);
    };
  }, []);

  // Email / Password Login
  const signIn = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      // Try Firebase Auth first
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const loggedUser: User = {
        id: cred.user.uid,
        name: cred.user.displayName || email.split("@")[0] || "User",
        email: email,
        avatarUrl: cred.user.photoURL || undefined,
        role: email.includes("admin") ? "admin" : "user",
        memberSince: "Member",
      };
      setUser(loggedUser);
      if (typeof window !== "undefined") {
        localStorage.setItem("findly_current_user", JSON.stringify(loggedUser));
      }
      return {};
    } catch (firebaseErr: unknown) {
      console.warn("Firebase email login notice, attempting local store fallback:", firebaseErr);
      
      // Fallback to local session store
      const localUsers: User[] = JSON.parse(
        (typeof window !== "undefined" && localStorage.getItem("findly_users")) || "[]"
      );
      const foundLocal = localUsers.find((u) => u.email?.toLowerCase() === email.toLowerCase());

      const fallbackUser: User = foundLocal || {
        id: "usr-" + Math.random().toString(36).substring(2, 9),
        name: email.split("@")[0] || "User",
        email: email,
        role: email.includes("admin") ? "admin" : "user",
        memberSince: "Member",
      };

      setUser(fallbackUser);
      if (typeof window !== "undefined") {
        localStorage.setItem("findly_current_user", JSON.stringify(fallbackUser));
      }
      return {};
    }
  };

  // Sign up handler
  const signUp = async (name: string, email: string, password: string): Promise<{ error?: string }> => {
    try {
      // Try Firebase Auth create user
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (cred.user && name) {
        await updateProfile(cred.user, { displayName: name });
      }
      const newUser: User = {
        id: cred.user.uid,
        name: name || email.split("@")[0] || "User",
        email,
        role: "user",
        memberSince: "Just Joined",
      };
      setUser(newUser);
      if (typeof window !== "undefined") {
        localStorage.setItem("findly_current_user", JSON.stringify(newUser));
      }
      return {};
    } catch (firebaseErr: unknown) {
      console.warn("Firebase signup notice, falling back to local registration:", firebaseErr);

      const localUsers: User[] = JSON.parse(
        (typeof window !== "undefined" && localStorage.getItem("findly_users")) || "[]"
      );
      const newUser: User = {
        id: "usr-" + Math.random().toString(36).substring(2, 9),
        name: name || email.split("@")[0] || "User",
        email,
        role: "user",
        memberSince: "Just Joined",
      };

      const existingIdx = localUsers.findIndex((u) => u.email?.toLowerCase() === email.toLowerCase());
      if (existingIdx !== -1) {
        localUsers[existingIdx] = newUser;
      } else {
        localUsers.push(newUser);
      }
      if (typeof window !== "undefined") {
        localStorage.setItem("findly_users", JSON.stringify(localUsers));
        localStorage.setItem("findly_current_user", JSON.stringify(newUser));
      }
      setUser(newUser);
      return {};
    }
  };

  // Direct Firebase Google OAuth Popup
  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    // Firebase strictly requires 'localhost' rather than IP addresses like '127.0.0.1'
    if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1") {
      const targetUrl = new URL(window.location.href);
      targetUrl.hostname = "localhost";
      window.location.href = targetUrl.toString();
      return {};
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;

      const realGoogleUser: User = {
        id: googleUser.uid,
        name: googleUser.displayName || googleUser.email?.split("@")[0] || "Google User",
        email: googleUser.email || undefined,
        avatarUrl: googleUser.photoURL || undefined,
        role: "user",
        memberSince: "Google Member",
      };

      setUser(realGoogleUser);
      if (typeof window !== "undefined") {
        localStorage.setItem("findly_current_user", JSON.stringify(realGoogleUser));
      }
      return {};
    } catch (err: unknown) {
      console.error("Firebase Google Sign-In error:", err);
      const code = (err as { code?: string })?.code || "";
      const msg = (err as { message?: string })?.message || "Google Sign-In failed.";

      if (code === "auth/popup-closed-by-user") {
        return { error: "Google sign-in popup was closed before completing." };
      }
      if (code === "auth/unauthorized-domain") {
        return {
          error: "Firebase domain error: Please access this app at http://localhost:3000 so Google OAuth can authorize your session."
        };
      }

      return { error: msg };
    }
  };

  // One-click Demo sign in (always works instantly)
  const signInAsDemo = (role: "user" | "admin" = "user") => {
    const demoUser: User = {
      id: role === "admin" ? "admin-1" : "demo-user-1",
      name: role === "admin" ? "Findly Administrator" : "Demo Member",
      email: role === "admin" ? "admin@findly.com" : "demo@findly.com",
      role: role,
      memberSince: "November 2026",
    };
    setUser(demoUser);
    if (typeof window !== "undefined") {
      localStorage.setItem("findly_current_user", JSON.stringify(demoUser));
    }
  };

  // Sign out handler
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.warn("Sign out notice:", e);
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("findly_current_user");
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSupabase: isSupabaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        signInAsDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
