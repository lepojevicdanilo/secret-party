import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBhI08xFRWDgeWFzu9SzalS0rysFpJn4f8",
  authDomain: "secret-party-d63ef.firebaseapp.com",
  databaseURL: "https://secret-party-d63ef-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "secret-party-d63ef",
  storageBucket: "secret-party-d63ef.firebasestorage.app",
  messagingSenderId: "342764951778",
  appId: "1:342764951778:web:d78abffb959959ca6f66bb",
  measurementId: "G-RV0HXG6B3J"
};

const preview=process.env.NEXT_PUBLIC_DEPLOYMENT_ENV==="preview";
let configured;
try { configured=process.env.NEXT_PUBLIC_FIREBASE_CONFIG ? JSON.parse(process.env.NEXT_PUBLIC_FIREBASE_CONFIG) : null; } catch { configured=null; }
const safePreview={apiKey:"AIzaSyPreviewNotConfigured0000000000000000",authDomain:"demo-secret-party-preview.firebaseapp.com",projectId:"demo-secret-party-preview",appId:"1:123:web:preview"};
const selected=preview && (!configured?.projectId || configured.projectId==="secret-party-d63ef") ? safePreview : (configured || firebaseConfig);
const app = initializeApp(selected);

export const db = getFirestore(app);
export const auth = getAuth(app);