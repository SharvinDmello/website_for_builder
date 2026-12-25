"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { auth } from "@/lib/auth";
import { demoAdmin } from "@/lib/demoData";

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          let profileData = {};
          if (userDoc.exists()) {
            profileData = userDoc.data();
          } else {
            // Document doesn't exist, create it (e.g., for Google logins)
            profileData = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              fullName: firebaseUser.displayName || "User",
              role: "user",
              createdAt: new Date().toISOString(),
            };
            try {
              await setDoc(userDocRef, profileData);
            } catch (err) {
              console.error("Failed to create profile:", err);
            }
          }

          setUser({ ...firebaseUser, ...profileData });
        } catch (err) {
          console.error("Failed to fetch user profile:", err);
          setUser(firebaseUser);
        }
      } else {
        const demoSession = !isFirebaseConfigured && sessionStorage.getItem("demoAdmin");
        setUser(demoSession ? demoAdmin : null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    if (!isFirebaseConfigured) {
      if (password !== process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD) throw new Error("Wrong demo password");
      sessionStorage.setItem("demoAdmin", "true");
      setUser(demoAdmin);
      return;
    }
    return await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password, fullName) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Create profile document
    await setDoc(doc(db, "users", firebaseUser.uid), {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      fullName: fullName,
      role: "user",
      createdAt: new Date().toISOString(),
    });
    
    return userCredential;
  };

  const loginWithGoogle = async () => {
    const googleProvider = new GoogleAuthProvider();
    return await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    if (!isFirebaseConfigured) {
      sessionStorage.removeItem("demoAdmin");
      setUser(null);
      return;
    }
    return await signOut(auth);
  };

  const updateProfile = async (updatedData) => {
    if (user) {
      try {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, updatedData, { merge: true });
        setUser({ ...user, ...updatedData });
      } catch (err) {
        console.error("Failed to update profile:", err);
        throw err;
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, loginWithGoogle, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
