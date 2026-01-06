import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC9BJ2mJaBuhOWO4BYxJGrTWjsN1Q0zu9Q",
  authDomain: "smart-expense-tracker-bb47a.firebaseapp.com",
  projectId: "smart-expense-tracker-bb47a",
  storageBucket: "smart-expense-tracker-bb47a.appspot.com",
  messagingSenderId: "646547855330",
  appId: "1:646547855330:web:26464e2255b33613140bbb"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
