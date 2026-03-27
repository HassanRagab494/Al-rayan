import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBmZDRslCLOkkE2wRgcosz6eFFw7ht5rB8",
  authDomain: "al-rayan-3b716.firebaseapp.com",
  projectId: "al-rayan-3b716",
  storageBucket: "al-rayan-3b716.firebasestorage.app",
  messagingSenderId: "393698319228",
  appId: "1:393698319228:web:af5cb56f634b6c5c56a2f9",
  measurementId: "G-ZRSD5YTQPT"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);