/* YAN AGENCY · Console — couche Firebase (Auth + Firestore), chargée seulement si activée.
   Structure : consoles/{uid}            -> catalogue, réglages, journal
               consoles/{uid}/clients/{id} -> fiche client + ses paiements pointés */
export async function initCloud(opts) {
  const B = `https://www.gstatic.com/firebasejs/${opts.sdk}/`;
  const [A, U, F] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const app = A.initializeApp(opts.config);
  const auth = U.getAuth(app);
  auth.languageCode = 'fr';
  let fs;
  try {
    fs = F.initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
    });
  } catch (e) {
    fs = F.initializeFirestore(app, { ignoreUndefinedProperties: true });
  }
  if (opts.emulator) {
    U.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    F.connectFirestoreEmulator(fs, '127.0.0.1', 8080);
  }
  const root = uid => F.doc(fs, 'consoles', uid);
  const col = uid => F.collection(fs, 'consoles', uid, 'clients');
  const unpack = (metaSnap, clientsSnap) => ({
    meta: metaSnap.exists() ? metaSnap.data() : null,
    clients: clientsSnap.docs.map(d => ({ id: d.id, ...d.data() })),
  });

  return {
    user: () => auth.currentUser,
    onUser: cb => U.onAuthStateChanged(auth, cb),
    async signIn(email, pass, remember) {
      await U.setPersistence(auth, remember ? U.browserLocalPersistence : U.browserSessionPersistence);
      return (await U.signInWithEmailAndPassword(auth, email, pass)).user;
    },
    signOut: () => U.signOut(auth),
    resetPassword: email => U.sendPasswordResetEmail(auth, email),
    async changePassword(current, next) {
      const u = auth.currentUser;
      await U.reauthenticateWithCredential(u, U.EmailAuthProvider.credential(u.email, current));
      await U.updatePassword(u, next);
    },
    async load(uid) {
      const [m, c] = await Promise.all([F.getDoc(root(uid)), F.getDocs(col(uid))]);
      return unpack(m, c);
    },
    /* Appelle cb({meta, clients}) à chaque changement confirmé par le serveur (pas sur nos propres écritures en attente). */
    watch(uid, cb) {
      let m = null, c = null;
      const emit = () => { if (m && c && !m.metadata.hasPendingWrites && !c.metadata.hasPendingWrites) cb(unpack(m, c)); };
      const u1 = F.onSnapshot(root(uid), s => { m = s; emit(); }, e => console.warn(e));
      const u2 = F.onSnapshot(col(uid), s => { c = s; emit(); }, e => console.warn(e));
      return () => { u1(); u2(); };
    },
    /* ops : [{ type: 'meta', data } | { type: 'set', id, data } | { type: 'del', id }] — par lots de 450 */
    async write(uid, ops) {
      for (let i = 0; i < ops.length; i += 450) {
        const b = F.writeBatch(fs);
        for (const op of ops.slice(i, i + 450)) {
          if (op.type === 'meta') b.set(root(uid), { ...op.data, updatedAt: F.serverTimestamp() });
          else if (op.type === 'set') b.set(F.doc(col(uid), op.id), op.data);
          else b.delete(F.doc(col(uid), op.id));
        }
        await b.commit();
      }
    },
  };
}
