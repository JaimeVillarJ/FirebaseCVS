// src/firebase.ts
import { initializeApp } from "firebase/app";
// 1. Importamos la función para obtener la base de datos de Firestore
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAZdd-sUYD-Uvr2fbPFZpoDUy-towah8fs",
  authDomain: "fundamentos-b7e39.firebaseapp.com",
  projectId: "fundamentos-b7e39",
  storageBucket: "fundamentos-b7e39.firebasestorage.app",
  messagingSenderId: "925939995528",
  appId: "1:925939995528:web:28227f97313ce95604203d",
  measurementId: "G-ZR0V9N27FK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 2. Inicializamos Firestore y lo EXPORTAMOS con "export"
export const db = getFirestore(app);