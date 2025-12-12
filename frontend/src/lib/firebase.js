import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
const firebaseConfig = {
  apiKey: "AIzaSyBBx1f5QHi8oljBC4GZOF7EiIKqjKLBQ9E",
  authDomain: "cis-4500-final-project-c752c.firebaseapp.com",
  projectId: "cis-4500-final-project-c752c",
  storageBucket: "cis-4500-final-project-c752c.firebasestorage.app",
  messagingSenderId: "800733931468",
  appId: "1:800733931468:web:00b076812dc4ab555f9f69"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { 
  app, 
  auth, 
  googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
};