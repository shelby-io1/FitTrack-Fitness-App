import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyAOKnpLWa29GhKig6xe9u7NEDSV861SOi8',
  authDomain: 'fitness-tracker-app-f5c2f.firebaseapp.com',
  projectId: 'fitness-tracker-app-f5c2f',
  storageBucket: 'fitness-tracker-app-f5c2f.firebasestorage.app',
  messagingSenderId: '493531587105',
  appId: '1:493531587105:web:b0a452c76bc4e99eef3960',
  measurementId: 'G-7QN88T4THH',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
