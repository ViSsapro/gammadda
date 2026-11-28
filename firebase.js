import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
const firebaseConfig = {
  apiKey: "AIzaSyDySjQDerKI1aPBue4wJjJnpfNPBwQmSUY",
  authDomain: "gammadda-veyangoda.firebaseapp.com",
  projectId: "gammadda-veyangoda",
  storageBucket: "gammadda-veyangoda.firebasestorage.app",
  messagingSenderId: "765665549598",
  appId: "1:765665549598:web:30a02b8036e31f8e6ffd0f"
};
export const app=initializeApp(firebaseConfig);
export const db=getFirestore(app);
export const auth=getAuth(app);
