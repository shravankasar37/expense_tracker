import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAYykrmo88W4gZEFgiv2yVW6-bb2BqAks4",
  authDomain: "expense-tracker-a5ae8.firebaseapp.com",
  projectId: "expense-tracker-a5ae8",
  storageBucket: "expense-tracker-a5ae8.firebasestorage.app",
  messagingSenderId: "191632322216",
  appId: "1:191632322216:web:0eb73bc36508e3ee36dc9d",
  measurementId: "G-RY20KXMRF3"
};

// Initialize Firebase only if there are no existing apps initialized
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
