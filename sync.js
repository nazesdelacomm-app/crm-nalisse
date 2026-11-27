// Liaison avec Firebase : connexion, lecture en temps réel, écriture, appels à l'IA.
// L'appli (app.js) ne parle qu'à window.Cloud.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, setPersistence, browserLocalPersistence }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, setDoc, deleteDoc, onSnapshot, collection, query, where, orderBy, limit, getDoc, terminate, clearIndexedDbPersistence }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-functions.js";
import { firebaseConfig, FUNCTIONS_REGION } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let db;
try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch (e) { db = initializeFirestore(app, {}); }
const fns = getFunctions(app, FUNCTIONS_REGION);
const iaCall = httpsCallable(fns, "ia", { timeout: 180000 });
const unsubs = [];
const clean = o => JSON.parse(JSON.stringify(o));

window.Cloud = {
  ready: true,
  user: null,
  onAuth(cb) { setPersistence(auth, browserLocalPersistence).catch(() => {}); onAuthStateChanged(auth, u => { this.user = u; cb(u); }); },
  signIn: (email, pw) => signInWithEmailAndPassword(auth, email.trim(), pw),
  // À la déconnexion, on efface aussi la copie locale des fiches (téléphone prêté, poste partagé), puis on recharge.
  async signOut() { this.stopAll(); try { await signOut(auth); await terminate(db); await clearIndexedDbPersistence(db); } catch (e) { console.warn(e); } location.reload(); },
  reset: email => sendPasswordResetEmail(auth, email.trim()),
  email() { return ((auth.currentUser && auth.currentUser.email) || "").toLowerCase(); },
  getDoc: async path => { const s = await getDoc(doc(db, path)); return s.exists() ? s.data() : null; },
  setDoc: (path, data, merge) => setDoc(doc(db, path), clean(data), merge ? { merge: true } : undefined),
  set: (col, id, data) => setDoc(doc(db, col, id), clean(data)).catch(e => Cloud.err(e, col)),
  del: (col, id) => deleteDoc(doc(db, col, id)).catch(e => Cloud.err(e, col)),
  watchDoc(path, cb, onErr) { unsubs.push(onSnapshot(doc(db, path), s => cb(s.exists() ? s.data() : null), e => onErr && onErr(e))); },
  watch(col, cb, opts = {}) {
    let q = collection(db, col);
    const parts = [];
    if (opts.where) parts.push(where(...opts.where));
    if (opts.orderBy) parts.push(orderBy(...opts.orderBy));
    if (opts.limit) parts.push(limit(opts.limit));
    if (parts.length) q = query(q, ...parts);
    unsubs.push(onSnapshot(q, s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data())), s.metadata.hasPendingWrites), e => Cloud.err(e, col)));
  },
  stopAll() { while (unsubs.length) { try { unsubs.pop()(); } catch (e) {} } },
  err(e, where) { console.warn("Firebase", where, e); if (window.onCloudError) window.onCloudError(e, where); },
  async ia(action, payload) { const r = await iaCall(Object.assign({ action }, payload)); return r.data; }
};
window.dispatchEvent(new Event("cloud-ready"));
