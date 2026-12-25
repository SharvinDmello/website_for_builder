import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore/lite";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { demoSettings } from "@/lib/demoData";

// Several components on a page ask at once; they share one request.
let pending = null;
const loadSettings = () =>
  (pending ??= getDoc(doc(db, "settings", "general")).finally(() => { pending = null; }));

export function useSettings() {
  const [settings, setSettings] = useState(isFirebaseConfigured ? null : demoSettings);
  
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const fetchSettings = async () => {
      try {
        const docSnap = await loadSettings();
        if (docSnap.exists()) {
          setSettings(docSnap.data());
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      }
    };
    fetchSettings();
  }, []);

  return settings;
}
