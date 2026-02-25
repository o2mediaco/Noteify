import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
// Replace these values with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAoPgNqVEbZ6GzTQHfd5pP6iE9vVtVlMJw',
  authDomain: 'noteify-5e783.firebaseapp.com',
  projectId: 'noteify-5e783',
  storageBucket: 'noteify-5e783.firebasestorage.app',
  messagingSenderId: '213726495617',
  appId: '1:213726495617:web:85384893ee0e7c5e435e80',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
