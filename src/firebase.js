import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB6xlbsS73QIab4wV9wmQdXR_s4tJsBpWU",
  authDomain: "contadoria-f4ac0.firebaseapp.com",
  projectId: "contadoria-f4ac0",
  storageBucket: "contadoria-f4ac0.firebasestorage.app",
  messagingSenderId: "666759077573",
  appId: "1:666759077573:web:b6bd112da6545edc551aac",
  measurementId: "G-9SFV1KRL8H"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
