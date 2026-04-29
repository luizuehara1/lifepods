import { initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBKVKAxjUYoJ2f4CCnKFVgtU2UUsily5zg",
  authDomain: "tabacariamartielo.firebaseapp.com",
  projectId: "tabacariamartielo",
  storageBucket: "tabacariamartielo.firebasestorage.app",
  messagingSenderId: "202550154387",
  appId: "1:202550154387:web:4088707d8b1f63b87f6966",
  measurementId: "G-56MNVPZJDM",
};

const app = initializeApp(firebaseConfig);

// 🔥 IMPORTANTE (resolve erro offline)
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

export const auth = getAuth(app);
