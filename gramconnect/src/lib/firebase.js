// Firebase initialization with safe fallback for demo mode
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if Firebase is properly configured
export const isFirebaseConfigured = () =>
  !!(firebaseConfig.apiKey && firebaseConfig.apiKey !== 'your_api_key_here');

let app = null;
let auth = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (e) {
    console.warn('Firebase init failed, using demo mode:', e.message);
  }
}

const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

export const signInWithGoogle = async () => {
  if (!auth) throw new Error('DEMO_MODE');
  return signInWithPopup(auth, googleProvider);
};

export const signOutUser = async () => {
  if (auth) await signOut(auth);
};

export const subscribeToAuthChanges = (callback) => {
  if (!auth) { callback(null); return () => {}; }
  return onAuthStateChanged(auth, callback);
};

export { auth };
