/* Configuration Firebase de la console (projet yan-ym).
   Ces clés web sont publiques par nature : la protection vient de Firebase Auth et des règles Firestore
   (firestore.rules), qui réservent les données au seul compte administrateur.
   enabled: false  -> la console reste en mode local (données chiffrées dans le navigateur).
   enabled: true   -> connexion Firebase + synchronisation Firestore sur tous les appareils. */
window.YA_FIREBASE = {
  enabled: true,
  // E-mail du compte administrateur créé dans Firebase Auth (le même que dans firestore.rules).
  // Saisir « Yan Agency » comme identifiant y renvoie.
  adminEmail: 'yanagency-nosybe@proton.me',
  sdk: '13.5.0',
  config: {
    apiKey: 'AIzaSyCFRzn7aTxtkA0D4AtlDjQIjT_jdXnYSUQ',
    authDomain: 'yan-ym.firebaseapp.com',
    projectId: 'yan-ym',
    storageBucket: 'yan-ym.firebasestorage.app',
    messagingSenderId: '992236960814',
    appId: '1:992236960814:web:39e6054cc4ca10d5d473bf',
  },
};

/* Fichier ouvert en local (file:// ou localhost) avec ?local=1 : ancienne console locale, pour exporter les données saisies avant le cloud. */
if ((location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && /[?&]local=1\b/.test(location.search)) {
  window.YA_FIREBASE.enabled = false;
}

/* Tests en local uniquement : http://127.0.0.1:…/admin/?emu=1 utilise les émulateurs Firebase (jamais la vraie base). */
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]emu=1\b/.test(location.search)) {
  Object.assign(window.YA_FIREBASE, { enabled: true, emulator: true, adminEmail: 'admin@ya.test' });
}
