const firebaseConfig = {
  apiKey: "AIzaSyDVlZeLKp8gOoOjSO-39jI6LATXJaFy2FU",
  authDomain: "cake-login-3ecda.firebaseapp.com",
  projectId: "cake-login-3ecda",
  storageBucket: "cake-login-3ecda.firebasestorage.app",
  messagingSenderId: "251766781090",
  appId: "1:251766781090:web:bde3d677672c0c8ede93fb",
  measurementId: "G-F3PGG04PV4"
};

if (typeof firebase !== 'undefined') {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
      console.log('Firebase initialized successfully');
    } else {
      console.log('Firebase already initialized');
    }
    window.firebaseAuth = firebase.auth();
    window.firebaseDb = firebase.firestore();
  } catch (error) {
    console.error('Firebase initialization error:', error);
  }
} else {
  console.error('Firebase scripts not loaded. Check script tags in HTML.');
}
