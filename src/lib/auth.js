import { getAuth } from "firebase/auth";
import { app } from "@/lib/firebase";

// Separate from firebase.js so public pages do not download the auth SDK.
export const auth = getAuth(app);
