// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { useEffect, useState } from "react";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  // apiKey: "AIzaSyCi8UErpgkuDk4JsqnBF4MY4FAm0s-Berw",
  // authDomain: "mobi-742d9.firebaseapp.com",
  // projectId: "mobi-742d9",
  // storageBucket: "mobi-742d9.firebasestorage.app",
  // messagingSenderId: "884679188905",
  // appId: "1:884679188905:web:11cbf267ccbf1bf88724b8",
  // measurementId: "G-54HBDP8L12"
  apiKey: "AIzaSyA4zdfx7vCrvVYuymJGwwFC82H5wVDB_JI",
  authDomain: "mobi-9d870.firebaseapp.com",
  projectId: "mobi-9d870",
  storageBucket: "mobi-9d870.firebasestorage.app",
  messagingSenderId: "25019001858",
  appId: "1:25019001858:web:8aaadbdfea67656747cb1b",
  measurementId: "G-J9SGYDNKJ1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

// Analytics only in browser
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { analytics };
export default app;
