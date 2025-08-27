// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDBENpUTb-7TQzkNmU66zDuFEzbmt9SQLA",
  authDomain: "citas-medicas-f757f.firebaseapp.com",
  projectId: "citas-medicas-f757f",
  storageBucket: "citas-medicas-f757f.firebasestorage.app",
  messagingSenderId: "33577602691",
  appId: "1:33577602691:web:f1bdefe4361b8a08f8d5b6"
};

// Initialize Firebase
const appFirebase = initializeApp(firebaseConfig);
export default appFirebase; 
