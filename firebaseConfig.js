import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBMx0ANUOR3Fw6Ksy3-oGg3b5qKvbmevaM",
  authDomain: "labterminal-b5db1.firebaseapp.com",
  databaseURL: "https://labterminal-b5db1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "labterminal-b5db1",
  storageBucket: "labterminal-b5db1.firebasestorage.app",
  messagingSenderId: "346749700893",
  appId: "1:346749700893:web:21edc0142d6b878369eff4",
  measurementId: "G-WS288Y0S4F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
