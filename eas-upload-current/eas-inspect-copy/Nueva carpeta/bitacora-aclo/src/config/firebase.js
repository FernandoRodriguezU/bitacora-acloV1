import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAjwlygqcKz5cz3rjYaAUR-M7N_4I7zlSw",
  authDomain: "bitacora-aclo.firebaseapp.com",
  projectId: "bitacora-aclo",
  storageBucket: "bitacora-aclo.appspot.com", // 👈 corregido (no .firebasestorage.app)
  messagingSenderId: "507661154617",
  appId: "1:507661154617:web:bac6290150ee64adb250e8",
  measurementId: "G-ZKQVNV14FR",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
