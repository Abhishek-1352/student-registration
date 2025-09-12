import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";


const firebaseConfig = {
  apiKey: "AIzaSyCM0QQnCLaQOQO6rQDwd9I9FFtTkfnNYLI",
  authDomain: "campushub-aa533.firebaseapp.com",
  projectId: "campushub-aa533",
  storageBucket: "campushub-aa533.firebasestorage.app",
  messagingSenderId: "735026292405",
  appId: "1:735026292405:web:de938e841266d66dec80fc",
  measurementId: "G-QXFGX4XFHR"
};

const app = initializeApp(firebaseConfig);
// Initialize Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);