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
  const col = (uid, name = 'clients') => F.collection(fs, 'consoles', uid, name);
  const docs = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
  // Collections synchronisées sous consoles/{uid}
  const COLS = ['clients', 'quotes', 'expenses'];
  const unpack = (metaSnap, snaps) => {
    const out = { meta: metaSnap.exists() ? metaSnap.data() : null };
    COLS.forEach((n, i) => { out[n] = snaps[i] ? docs(snaps[i]) : []; });
    return out;
  };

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
      const [m, ...snaps] = await Promise.all([F.getDoc(root(uid)), ...COLS.map(n => F.getDocs(col(uid, n)))]);
      return unpack(m, snaps);
    },
    /* Appelle cb({meta, clients, quotes, expenses}) à chaque changement confirmé par le serveur
       (pas sur nos propres écritures en attente).
       includeMetadataChanges : sans lui, la confirmation serveur d'une écriture locale (métadonnées seules)
       n'est pas signalée, l'écouteur reste « en attente » et n'émet plus rien ensuite. */
    watch(uid, cb) {
      const META = { includeMetadataChanges: true };
      let m = null; const snaps = COLS.map(() => null);
      const emit = () => {
        if (!m || m.metadata.hasPendingWrites || snaps.some(s => !s || s.metadata.hasPendingWrites)) return;
        cb(unpack(m, snaps));
      };
      const subs = [F.onSnapshot(root(uid), META, s => { m = s; emit(); }, e => console.warn(e))];
      COLS.forEach((n, i) => subs.push(F.onSnapshot(col(uid, n), META, s => { snaps[i] = s; emit(); }, e => console.warn(e))));
      return () => subs.forEach(u => u());
    },
    /* ops : [{ type: 'meta', data } | { type: 'set', col, id, data } | { type: 'del', col, id }] — col par défaut 'clients' ; par lots de 450 */
    async write(uid, ops) {
      for (let i = 0; i < ops.length; i += 450) {
        const b = F.writeBatch(fs);
        for (const op of ops.slice(i, i + 450)) {
          if (op.type === 'meta') b.set(root(uid), { ...op.data, updatedAt: F.serverTimestamp() });
          else if (op.type === 'set') b.set(F.doc(col(uid, op.col), op.id), op.data);
          else b.delete(F.doc(col(uid, op.col), op.id));
        }
        await b.commit();
      }
    },
  };
}
