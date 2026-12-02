import { initializeApp, getApps, getApp } from 'firebase/app'
import { initializeFirestore, getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyBdusUY9CM9SHFXkedMJrWpsm3UN-n3jwY',
  authDomain: 'app1-eb580.firebaseapp.com',
  projectId: 'app1-eb580',
  storageBucket: 'app1-eb580.firebasestorage.app',
  messagingSenderId: '424652974916',
  appId: '1:424652974916:web:43ab7c935dffe94f1f4511',
  measurementId: 'G-DDVYXEHB9Z',
}

// Evita reinicializar o Firebase durante hot-reload ou SSR no Next.js
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp()

// Força long-polling para evitar bloqueios/lentidão no canal do Firestore
export const db = (() => {
  try {
    return initializeFirestore(app, {
      experimentalForceLongPolling: true,
    })
  } catch {
    return getFirestore(app)
  }
})()

export const auth = getAuth(app)
