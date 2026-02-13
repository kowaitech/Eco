import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyB8hIweEU3AjF6lIvRsjEm7l203BUk1npQ",
  authDomain: "eco-point-6847a.firebaseapp.com",
  projectId: "eco-point-6847a",
  storageBucket: "eco-point-6847a.firebasestorage.app",
  messagingSenderId: "820920057869",
  appId: "1:820920057869:web:b5cb5f58a2c44cb459d544"
};

// ✅ Initialize app ONCE
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// ✅ Initialize auth ONCE
let auth;

if (Platform.OS === "web") {
  auth = getAuth(app);
} else {
  try {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    auth = getAuth(app);
  }
}

export { auth };
