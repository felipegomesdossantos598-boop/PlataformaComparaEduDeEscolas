import { initializeApp, getApps, getApp } from 'firebase/app'
import { initializeFirestore, getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyA5MWFlsVUNYoWxEm3MvAzkWxlDra1FwdE',
  authDomain: 'comparaedu-72ccb.firebaseapp.com',
  projectId: 'comparaedu-72ccb',
  storageBucket: 'comparaedu-72ccb.firebasestorage.app',
  messagingSenderId: '250232472482',
  appId: '1:250232472482:web:beffe46738c0ef2433e8fb',
}

// Evita reinicializar o Firebase durante hot-reload ou SSR no Next.js
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp()

// Força long-polling para evitar travamentos/lentidão em redes que bloqueiam WebChannel/streaming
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
