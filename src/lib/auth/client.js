import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";

const googleProvider = new GoogleAuthProvider();

export const authClient = {
  async signUpWithEmail({ email, password, fullName }) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await updateProfile(user, { displayName: fullName });
    return { user, error: null };
  },

  async signInWithEmail({ email, password }) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return { user: userCredential.user, error: null };
  },

  async signInWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    return { user: result.user, error: null };
  },

  async resetPassword({ email }) {
    await sendPasswordResetEmail(auth, email);
    return { error: null };
  },

  async signOut() {
    const { signOut } = await import("firebase/auth");
    await signOut(auth);
  },
};
