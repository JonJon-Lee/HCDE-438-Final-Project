import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyChQw3rf2z42XQtiomEaKflbSErJnxcJ50",
  authDomain: "color-palette-lens.firebaseapp.com",
  projectId: "color-palette-lens",
  storageBucket: "color-palette-lens.firebasestorage.app",
  messagingSenderId: "1060164894138",
  appId: "1:1060164894138:web:8b8ddc52070304b44cf183"
};

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
