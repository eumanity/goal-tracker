
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBrx4BKF2UReftcFgU4whJYCpVwiUpbdpE",
  authDomain: "el-nonso-ai.firebaseapp.com",
  projectId: "el-nonso-ai",
  storageBucket: "el-nonso-ai.firebasestorage.app",
  messagingSenderId: "1028613887178",
  appId: "1:1028613887178:web:b1298e858c42da86021033"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
