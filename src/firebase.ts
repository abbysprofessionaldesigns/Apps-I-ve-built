import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import config from '../firebase-applet-config.json';

let app;
let auth: any = null;
let db: any = null;

try {
  if (config && config.apiKey && config.projectId) {
    app = getApps().length === 0 ? initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId
    }) : getApp();

    auth = getAuth(app);
    db = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);

    // Enable offline indexedDB persistence for hybrid/APK environments
    if (typeof window !== 'undefined') {
      enableIndexedDbPersistence(db).catch((err) => {
        console.warn('Firestore offline persistence initialization failed:', err.code);
      });
    }
  } else {
    console.warn('Firebase configuration is incomplete or missing. Running in local-only offline mode.');
  }
} catch (error) {
  console.error('Failed to initialize Firebase SDK. Running in local-only offline mode:', error);
}

export { auth, db };
