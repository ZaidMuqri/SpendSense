"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { onAuthStateChanged, signOut as fbSignOut } from "firebase/auth";
import { authClient } from "@/lib/auth/client";
import { auth } from "@/lib/firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      setInitialized(true);
    });
    return () => unsubscribe();
  }, []);

  const signUpWithEmail = useCallback(async ({ email, password, fullName }) => {
    return authClient.signUpWithEmail({ email, password, fullName });
  }, []);

  const signInWithEmail = useCallback(async ({ email, password }) => {
    return authClient.signInWithEmail({ email, password });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    return authClient.signInWithGoogle();
  }, []);

  const resetPassword = useCallback(async ({ email }) => {
    return authClient.resetPassword({ email });
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
  }, []);

  const value = {
    user,
    loading,
    initialized,
    isAuthenticated: !!user && !loading,
    signUpWithEmail,
    signInWithEmail,
    signInWithGoogle,
    resetPassword,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
