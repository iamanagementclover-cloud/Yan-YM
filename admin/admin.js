/* YAN AGENCY · Console admin
   Application autonome (aucun serveur) : les données sont chiffrées (AES-GCM) dans le navigateur,
   avec une clé dérivée du mot de passe (PBKDF2). Sans le mot de passe, elles sont illisibles. */
(() => {
'use strict';

/* ================= Outils ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const NF = new Intl.NumberFormat('fr-FR');
/* Devise : tout est stocké en ariary ; l'affichage et la saisie suivent la devise choisie (Ar ou €). */
const NF2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const CUR = () => (typeof db !== 'undefined' && db && db.settings && db.settings.currency === 'EUR') ? 'EUR' : 'MGA';
const RATE = () => (typeof db !== 'undefined' && db && db.settings && +db.settings.rate > 0) ? +db.settings.rate : 5000;
const SYM = () => CUR() === 'EUR' ? '€' : 'Ar';
const toDisp = n => CUR() === 'EUR' ? (+n || 0) / RATE() : (+n || 0);
const fromDisp = v => CUR() === 'EUR' ? Math.round((+v || 0) * RATE()) : Math.round(+v || 0);
const dispVal = n => n ? Math.round(toDisp(n) * 100) / 100 : '';
const moneyStep = () => CUR() === 'EUR' ? '1' : '1000';
const ar = n => CUR() === 'EUR' ? NF2.format(Math.round(toDisp(n) * 100) / 100) + ' €' : NF.format(Math.round(n || 0)) + ' Ar';
const arShort = n => { const v = toDisp(n); return v >= 1e6 ? (Math.round(v / 1e5) / 10).toString().replace('.', ',') + ' M' : v >= 1e4 ? Math.round(v / 1e3) + ' k' : NF.format(Math.round(v)); };
const sum = (a, f = x => x) => a.reduce((s, x) => s + (+f(x) || 0), 0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const enc = new TextEncoder(), dec = new TextDecoder();

const mkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
const NOW = () => mkey(new Date());
const addM = (k, n) => { let [y, m] = k.split('-').map(Number); m += n; y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1; return y + '-' + String(m).padStart(2, '0'); };
const mDate = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1); };
const mLong = k => mDate(k).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
const mShort = k => mDate(k).toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
const mDiff = (a, b) => { const [ya, ma] = a.split('-').map(Number), [yb, mb] = b.split('-').map(Number); return (yb - ya) * 12 + (mb - ma); };
const okMonth = k => /^\d{4}-\d{2}$/.test(k || '');

/* ================= Icônes ================= */
const P = {
  grid: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3 21l2.2-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.6l1.3-1.2 2 .9c-.2 1.3-1.4 2-2.6 1.8-3.3-.6-6-3.3-6.5-6.6-.2-1.2.5-2.4 1.8-2.6l.9 2z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  trendDown: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15v4M20 7v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  pie: '<path d="M21.2 15.9A10 10 0 1 1 8 2.8"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.7-4 3-9 3s-9-1.3-9-3M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  repeat: '<path d="m17 1 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  apps: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  up: '<path d="m18 15-6-6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
const paintIcons = (root = document) => $$('i[data-ic]', root).forEach(el => { el.innerHTML = ic(el.dataset.ic); });

/* ================= Catalogue par défaut (tarifs du site) ================= */
const SOFT = [
  { id: 'lemon', name: 'Lemon', desc: 'Gestion hôtelière', color: '#a8f800', sub: 250000, sale: 3000000, setup: 0 },   // vert citron du logo
  { id: 'orbit', name: 'Orbit', desc: 'Caisse, stock et comptabilité', color: '#70f868', sub: 250000, sale: 0, setup: 0 }, // vert menthe du logo
  { id: 'jarvis', name: 'Jarvis', desc: "L'employé IA", color: '#b28cff', sub: 300000, sale: 0, setup: 0 },
  { id: 'octo', name: 'Octo', desc: 'Outil de community management', color: '#ff9a2e', sub: 250000, sale: 0, setup: 150000 },
  { id: 'tany3d', name: 'Tany 3D', desc: 'Plans et visites 3D', color: '#2fd47e', sub: 0, sale: 300000, setup: 0 },
];
const CATS = ['Community management', 'Marketing', 'Site web', 'Automatisation', 'Pack'];
const CAT_COLOR = { 'Community management': '#4f8dff', Marketing: '#ff6b9a', 'Site web': '#4fd1e8', Automatisation: '#b28cff', Pack: '#e4e8ee',
  Commission: '#2fd47e', Formation: '#ffd166', 'Déplacement': '#ff8a5b', Intervention: '#5ad1c8', 'Autre revenu': '#c3c8d0' };
// Revenus ponctuels saisis avec « + Revenu » (comptés dans les Prestations)
const EXTRA = [
  { id: 'commission', label: 'Commission', cat: 'Commission', name: 'Commission sur réservations' },
  { id: 'formation', label: 'Formation', cat: 'Formation', name: 'Formation' },
  { id: 'deplacement', label: 'Déplacement', cat: 'Déplacement', name: 'Frais de déplacement' },
  { id: 'intervention', label: 'Intervention', cat: 'Intervention', name: 'Intervention' },
  { id: 'autre', label: 'Autre', cat: 'Autre revenu', name: 'Autre revenu' },
];
const SERV = [
  { id: 'cm-presence', name: 'Réseaux sociaux · Présence', cat: 'Community management', mode: 'mensuel', price: 250000, desc: '2 posts / semaine, 1 réseau' },
  { id: 'cm-croissance', name: 'Réseaux sociaux · Croissance', cat: 'Community management', mode: 'mensuel', price: 450000, desc: '3 posts / semaine, Facebook + Instagram' },
  { id: 'cm-intensif', name: 'Réseaux sociaux · Intensif', cat: 'Community management', mode: 'mensuel', price: 650000, desc: '5 posts / semaine, tous réseaux' },
  { id: 'ads', name: 'Campagnes publicitaires', cat: 'Marketing', mode: 'mensuel', price: 250000, desc: 'Frais de gestion, hors budget pub' },
  { id: 'ota', name: 'Gestion Booking · Airbnb · Tripadvisor', cat: 'Marketing', mode: 'mensuel', price: 350000, desc: "Jusqu'à 10 chambres" },
  { id: 'ota-setup', name: 'Mise en place des plateformes', cat: 'Marketing', mode: 'oneshot', price: 300000, desc: 'Les 3 plateformes' },
  { id: 'emails', name: 'E-mails marketing', cat: 'Marketing', mode: 'mensuel', price: 200000, desc: 'Campagnes et relances' },
  { id: 'site-page', name: 'Site page unique', cat: 'Site web', mode: 'oneshot', price: 800000, desc: 'Forfait' },
  { id: 'site-vitrine', name: 'Site vitrine', cat: 'Site web', mode: 'oneshot', price: 1500000, desc: 'À partir de' },
  { id: 'site-hotel', name: 'Site hôtelier', cat: 'Site web', mode: 'oneshot', price: 2500000, desc: 'À partir de' },
  { id: 'site-boutique', name: 'Boutique en ligne', cat: 'Site web', mode: 'oneshot', price: 3500000, desc: 'À partir de' },
  { id: 'intervention', name: 'Intervention sur le site', cat: 'Site web', mode: 'oneshot', price: 50000, desc: "Tarif à l'heure" },
  { id: 'auto-ia', name: 'Automatisation IA', cat: 'Automatisation', mode: 'oneshot', price: 800000, desc: 'Par automatisation' },
  { id: 'auto-suivi', name: 'Suivi automatisation', cat: 'Automatisation', mode: 'mensuel', price: 50000, desc: 'Serveur, surveillance, coûts IA' },
  { id: 'pack-essentiel', name: 'Pack Essentiel', cat: 'Pack', mode: 'mensuel', price: 250000, desc: '+ 1 200 000 Ar de mise en place' },
  { id: 'pack-pro', name: 'Pack Pro', cat: 'Pack', mode: 'mensuel', price: 550000, desc: 'Réservations Directes 90 jours' },
  { id: 'pack-premium', name: 'Pack Premium', cat: 'Pack', mode: 'mensuel', price: 1500000, desc: 'Tout le Pro + logiciel + Jarvis' },
];
const SECTORS = ['Hôtel', 'Restaurant', 'Commerce', 'Excursions / Tourisme', 'Immobilier', 'PME / Services', 'Autre'];
const AVS = ['linear-gradient(135deg,#ffe58a,#c98a1c)', 'linear-gradient(135deg,#9cc2ff,#1f5fbf)', 'linear-gradient(135deg,#ffc08a,#ff7a2e)', 'linear-gradient(135deg,#b6f5d2,#2fbf7a)', 'linear-gradient(135deg,#f3d1ff,#9a5cf0)', 'linear-gradient(135deg,#ffd0d8,#ff5470)', 'linear-gradient(135deg,#ffffff,#7c838e)'];
const MODE_LABEL = { abonnement: 'Abonnement', vente: 'Vente', mensuel: 'Mensuel', oneshot: 'One-shot' };
const STATUS = { actif: ['Actif', 'ok'], prospect: ['Prospect', 'info'], termine: ['Terminé', 'mute'] };
const QSTATUS = { brouillon: ['Brouillon', 'mute'], envoye: ['Envoyé', 'info'], accepte: ['Accepté', 'ok'], refuse: ['Refusé', 'ko'] };

/* ================= Sécurité ================= */
const DB_KEY = 'ya-admin-db', CRED_KEY = 'ya-admin-cred', SES_KEY = 'ya-admin-session', FAIL_KEY = 'ya-admin-fail';
// Empreinte PBKDF2-SHA256 (150 000 tours) de l'identifiant + mot de passe : le mot de passe n'est jamais écrit en clair.
const CRED0 = { salt: 'ya-admin-2026-salt-7f3c', iter: 150000, hash: '7173365fa71deaa77dba8c59010f1c58d779a715617aa0b1bcd0ca330eadc7b1' };
const getCred = () => { try { return JSON.parse(localStorage.getItem(CRED_KEY)) || CRED0; } catch (e) { return CRED0; } };
const normUser = u => u.trim().toLowerCase().replace(/\s+/g, ' ');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rawKey = s => crypto.subtle.importKey('raw', enc.encode(s), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
async function hashCred(user, pass, salt, iter) {
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: iter }, await rawKey(user + '\u0000' + pass), 256);
  return hex(bits);
}
async function dataKey(pass, salt) {
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt + '-data'), iterations: 150000 },
    await rawKey(pass), { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
}

let db = null, KEY = null;
let saving = Promise.resolve();
function save() {
  if (CLOUD_ON) return scheduleSync();
  if (!KEY || !db) return;
  const snap = JSON.stringify(db);
  saving = saving.then(async () => {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, KEY, enc.encode(snap));
    localStorage.setItem(DB_KEY, JSON.stringify({ v: 1, iv: b64(iv), ct: b64(ct) }));
  }).catch(err => { console.error(err); toast('Sauvegarde impossible : stockage plein ?', 'ko'); });
  return saving;
}
async function loadDb(key) {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return defaults();
  const { iv, ct } = JSON.parse(raw);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ct));
  return migrate(JSON.parse(dec.decode(pt)));
}
function defaults() {
  return { v: 1, catalog: { software: SOFT.map(o => ({ ...o })), services: SERV.map(o => ({ ...o })) }, clients: [], quotes: [], expenses: [], pay: {}, log: [], settings: { lock: 30, currency: 'MGA', rate: 5000 } };
}
function migrate(d) {
  const base = defaults();
  d.catalog = d.catalog || base.catalog;
  d.catalog.software = d.catalog.software || base.catalog.software;
  d.catalog.services = d.catalog.services || base.catalog.services;
  // Anciennes couleurs par défaut -> couleurs des logos (une couleur choisie à la main n'est pas touchée)
  const OLD = { lemon: '#ffd84a', orbit: '#6fa4ff' };
  d.catalog.software.forEach(s => { if (OLD[s.id] && (s.color || '').toLowerCase() === OLD[s.id]) s.color = SOFT.find(x => x.id === s.id).color; });
  d.clients = Array.isArray(d.clients) ? d.clients : [];
  d.clients.forEach(c => { c.items = Array.isArray(c.items) ? c.items : []; c.status = STATUS[c.status] ? c.status : 'actif'; });
  d.quotes = Array.isArray(d.quotes) ? d.quotes : [];
  d.quotes.forEach(q => { q.lines = Array.isArray(q.lines) ? q.lines : []; q.status = QSTATUS[q.status] ? q.status : 'brouillon'; });
  d.expenses = Array.isArray(d.expenses) ? d.expenses : [];
  d.expenses.forEach(x => { x.amount = Math.max(0, +x.amount || 0); x.freq = x.freq === 'mensuel' ? 'mensuel' : 'ponctuel'; if (!okMonth(x.start)) x.start = NOW(); });
  d.pay = d.pay || {}; d.log = d.log || []; d.settings = Object.assign({ lock: 30, currency: 'MGA', rate: 5000 }, d.settings);
  return d;
}
async function persistSession(remember) {
  const jwk = await crypto.subtle.exportKey('jwk', KEY);
  const s = JSON.stringify({ exp: Date.now() + (remember ? 7 * 864e5 : 12 * 36e5), jwk });
  sessionStorage.setItem(SES_KEY, s);
  if (remember) localStorage.setItem(SES_KEY, s); else localStorage.removeItem(SES_KEY);
}
async function restoreSession() {
  const raw = sessionStorage.getItem(SES_KEY) || localStorage.getItem(SES_KEY);
  if (!raw) return false;
  try {
    const s = JSON.parse(raw);
    if (!s.exp || s.exp < Date.now()) throw 0;
    KEY = await crypto.subtle.importKey('jwk', s.jwk, { name: 'AES-GCM' }, true, ['encrypt', 'decrypt']);
    db = await loadDb(KEY);
    return true;
  } catch (e) { clearSession(); return false; }
}
function clearSession() { sessionStorage.removeItem(SES_KEY); localStorage.removeItem(SES_KEY); KEY = null; db = null; }

/* ================= Mode cloud (Firebase Auth + Firestore) ================= */
const CFG = window.YA_FIREBASE || {};
const CLOUD_ON = !!(CFG.enabled && CFG.config && CFG.config.apiKey);
let cloud = null, UID = null, unwatch = null, syncT = 0, syncing = false;
// Collections enregistrées telles quelles (les clients, eux, emportent leurs paiements)
const PLAIN_COLS = ['quotes', 'expenses'];
let synced = { meta: null, clients: {}, quotes: {}, expenses: {} };
// JSON à clés triées : Firestore ne garde pas l'ordre des clés, la comparaison doit en être indépendante.
const stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
const metaDoc = () => ({ v: 1, catalog: db.catalog, settings: db.settings, log: db.log });
function clientDoc(c) {
  const ids = new Set(c.items.map(i => i.id)), pay = {};
  for (const k in db.pay) if (ids.has(k.slice(0, k.indexOf('|')))) pay[k] = db.pay[k];
  return JSON.parse(JSON.stringify({ ...c, pay }));
}
function fromCloud(snap) {
  const d = migrate({ ...(snap.meta || {}), clients: [], quotes: [], expenses: [], pay: {} });
  delete d.updatedAt;
  d.clients = snap.clients.map(x => { const { pay, ...c } = x; Object.assign(d.pay, pay || {}); return c; })
    .sort((a, b) => (a.created || 0) - (b.created || 0));
  PLAIN_COLS.forEach(n => { d[n] = (snap[n] || []).slice().sort((a, b) => (a.created || 0) - (b.created || 0)); });
  return migrate(d);
}
function markSynced(snap) {
  synced = { meta: snap.meta ? stable({ v: snap.meta.v, catalog: snap.meta.catalog, settings: snap.meta.settings, log: snap.meta.log }) : null, clients: {}, quotes: {}, expenses: {} };
  snap.clients.forEach(c => { synced.clients[c.id] = stable(c); });
  PLAIN_COLS.forEach(n => (snap[n] || []).forEach(x => { synced[n][x.id] = stable(x); }));
}
function setSync(st) {
  const el = $('#syncState'); if (!el) return;
  const off = !navigator.onLine;
  const map = { ok: ['ok', off ? 'Hors ligne · enregistré sur l’appareil' : 'Synchronisé'], pending: ['pending', off ? 'Hors ligne · envoi en attente' : 'Synchronisation…'], error: ['ko', 'Erreur de synchronisation'] };
  const [cls, txt] = map[st] || map.ok;
  el.className = 'sync ' + (off && st !== 'error' ? 'off' : cls);
  el.innerHTML = `<i></i><span>${txt}</span>`;
}
function scheduleSync() { if (!UID || !db) return; clearTimeout(syncT); setSync('pending'); syncT = setTimeout(pushSync, 350); }
async function pushSync() {
  syncT = 0;
  if (!UID || !db) return;
  if (syncing) { syncT = setTimeout(pushSync, 300); return; }
  const ops = [], next = { meta: synced.meta, clients: { ...synced.clients }, quotes: { ...synced.quotes }, expenses: { ...synced.expenses } };
  const m = metaDoc(), ms = stable(m);
  if (ms !== synced.meta) { ops.push({ type: 'meta', data: JSON.parse(JSON.stringify(m)) }); next.meta = ms; }
  const seen = new Set();
  for (const c of db.clients) {
    seen.add(c.id);
    const d = clientDoc(c), s = stable(d);
    if (s !== synced.clients[c.id]) { ops.push({ type: 'set', id: c.id, data: d }); next.clients[c.id] = s; }
  }
  for (const id in synced.clients) if (!seen.has(id)) { ops.push({ type: 'del', id }); delete next.clients[id]; }
  for (const n of PLAIN_COLS) {
    const seenN = new Set();
    for (const x of db[n]) {
      seenN.add(x.id);
      const d = JSON.parse(JSON.stringify(x)), s = stable(d);
      if (s !== synced[n][x.id]) { ops.push({ type: 'set', col: n, id: x.id, data: d }); next[n][x.id] = s; }
    }
    for (const id in synced[n]) if (!seenN.has(id)) { ops.push({ type: 'del', col: n, id }); delete next[n][id]; }
  }
  if (!ops.length) return setSync('ok');
  synced = next; syncing = true;
  try { await cloud.write(UID, ops); setSync('ok'); }
  catch (e) {
    console.error(e); synced = { meta: null, clients: {}, quotes: {}, expenses: {} }; setSync('error');
    toast(e.code === 'permission-denied' ? 'Accès refusé par Firebase (règles de sécurité)' : 'Synchronisation impossible, nouvel essai bientôt', 'ko');
    syncT = setTimeout(pushSync, 15000);
  } finally { syncing = false; }
}
async function openCloudSession(user, pass) {
  UID = user.uid;
  const snap = await cloud.load(UID);
  if (!snap.meta && !snap.clients.length) {
    // Premier passage : on reprend les données locales chiffrées si le mot de passe est le même, sinon on part de zéro.
    let local = null;
    if (pass && localStorage.getItem(DB_KEY)) { try { local = await loadDb(await dataKey(pass, getCred().salt)); } catch (e) { local = null; } }
    db = local || defaults();
    synced = { meta: null, clients: {}, quotes: {}, expenses: {} };
    await pushSync();
    if (local && local.clients.length) setTimeout(() => toast(`${local.clients.length} client(s) local(aux) transféré(s) dans le cloud`, 'ok'), 900);
    else if (!local && localStorage.getItem(DB_KEY) && !localStorage.getItem('ya-admin-migrated')) setTimeout(() => toast('Données de l’ancienne console trouvées : Paramètres → Importer dans le cloud'), 1200);
  } else { db = fromCloud(snap); markSynced(snap); setSync('ok'); }
  unwatch && unwatch();
  unwatch = cloud.watch(UID, s => {
    wstat.calls++;
    if (syncT || syncing) { wstat.busy++; return; }    // une modification locale est en route : elle gagne
    const same = stable({ v: s.meta?.v, catalog: s.meta?.catalog, settings: s.meta?.settings, log: s.meta?.log }) === synced.meta
      && s.clients.length === Object.keys(synced.clients).length && s.clients.every(c => stable(c) === synced.clients[c.id])
      && PLAIN_COLS.every(n => (s[n] || []).length === Object.keys(synced[n]).length && (s[n] || []).every(x => stable(x) === synced[n][x.id]));
    if (same) { wstat.same++; return; }
    wstat.applied++;
    db = fromCloud(s); markSynced(s);
    render(); refreshDrawer();
    toast('Mis à jour depuis un autre appareil');
  });
}
async function cloudBoot() {
  try { cloud = await (await import('./cloud.js?v=20261212d')).initCloud(CFG); }
  catch (e) { console.error(e); showLogin('Connexion à Firebase impossible. Vérifiez internet puis rechargez.'); return; }
  let first = true;
  cloud.onUser(async user => {
    if (user && !UID && first) {
      try { await openCloudSession(user); enterApp(); } catch (e) { console.error(e); showLogin('Données inaccessibles : ' + (e.code || e.message)); }
    } else if (!user && first) showLogin();
    first = false;
  });
}
const wstat = { calls: 0, busy: 0, same: 0, applied: 0 };
if (CFG.emulator) window.__yaDebug = () => ({ UID, syncT: !!syncT, syncing, watching: !!unwatch, quotes: Object.keys(synced.quotes).length, expenses: Object.keys(synced.expenses).length, clients: Object.keys(synced.clients).length, ...wstat });
addEventListener('online', () => { if (UID) { setSync('pending'); pushSync(); } });
addEventListener('offline', () => { if (UID) setSync('ok'); });

/* ================= Connexion ================= */
function showLogin(msg) {
  $('#app').hidden = true;
  closeAllLayers();
  const L = $('#login'); L.hidden = false; L.classList.remove('leaving');
  $('#loginPass').value = '';
  $('#loginError').textContent = msg || '';
  setTimeout(() => ($('#loginUser').value ? $('#loginPass') : $('#loginUser')).focus(), 50);
}
function failState() { try { return JSON.parse(localStorage.getItem(FAIL_KEY)) || { n: 0, until: 0 }; } catch (e) { return { n: 0, until: 0 }; } }
async function onLogin(e) {
  e.preventDefault();
  const err = $('#loginError'), btn = $('#loginBtn'), card = $('#loginForm');
  if (!window.crypto || !crypto.subtle) { err.textContent = 'Ouvrez la console en https (ou en local) pour activer le chiffrement.'; return; }
  const f = failState();
  if (f.until > Date.now()) { err.textContent = `Trop d'essais. Réessayez dans ${Math.ceil((f.until - Date.now()) / 1000)} s.`; return; }
  const user = normUser($('#loginUser').value), pass = $('#loginPass').value;
  if (!user || !pass) { err.textContent = 'Identifiant et mot de passe requis.'; return; }
  btn.disabled = true; btn.querySelector('span').textContent = 'Vérification…'; err.textContent = '';
  if (CLOUD_ON) {
    try {
      if (!cloud) throw { code: 'no-cloud' };
      const raw = $('#loginUser').value.trim();
      const email = raw.includes('@') ? raw : (normUser(raw) === 'yan agency' && CFG.adminEmail) || '';
      if (!email) throw { code: 'auth/invalid-email' };
      const user = await cloud.signIn(email, pass, $('#loginRemember').checked);
      await openCloudSession(user, pass);
      $('#login').classList.add('leaving');
      setTimeout(enterApp, reduced ? 0 : 420);
    } catch (x) {
      console.warn(x);
      const msg = {
        'auth/invalid-credential': 'Identifiant ou mot de passe incorrect.', 'auth/wrong-password': 'Identifiant ou mot de passe incorrect.',
        'auth/user-not-found': 'Identifiant ou mot de passe incorrect.', 'auth/invalid-email': 'Identifiant inconnu : saisissez votre e-mail.',
        'auth/too-many-requests': 'Trop d’essais : compte bloqué quelques minutes par Firebase.', 'auth/network-request-failed': 'Pas de connexion internet.',
        'permission-denied': 'Compte reconnu, mais accès aux données refusé (règles Firestore).', 'no-cloud': 'Firebase indisponible : rechargez la page.',
      }[x.code] || 'Connexion impossible (' + (x.code || 'erreur') + ').';
      if (cloud && cloud.user()) cloud.signOut();
      UID = null;
      err.textContent = msg;
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    } finally { btn.disabled = false; btn.querySelector('span').textContent = 'Se connecter'; }
    return;
  }
  try {
    const cred = getCred();
    const h = await hashCred(user, pass, cred.salt, cred.iter);
    if (h !== cred.hash) {
      f.n++; if (f.n >= 5) { f.until = Date.now() + 60000 * Math.pow(2, Math.min(f.n - 5, 4)); }
      localStorage.setItem(FAIL_KEY, JSON.stringify(f));
      err.textContent = f.until > Date.now() ? 'Trop d’essais : console bloquée quelques minutes.' : 'Identifiant ou mot de passe incorrect.';
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      return;
    }
    localStorage.removeItem(FAIL_KEY);
    KEY = await dataKey(pass, cred.salt);
    try { db = await loadDb(KEY); } catch (x) { err.textContent = 'Données illisibles avec ce mot de passe.'; KEY = null; return; }
    await persistSession($('#loginRemember').checked);
    $('#login').classList.add('leaving');
    setTimeout(enterApp, reduced ? 0 : 420);
  } finally { btn.disabled = false; btn.querySelector('span').textContent = 'Se connecter'; }
}
function lock(msg) {
  if (CLOUD_ON) {
    clearTimeout(syncT); unwatch && unwatch(); unwatch = null;
    const out = () => { UID = null; db = null; synced = { meta: null, clients: {}, quotes: {}, expenses: {} }; cloud && cloud.signOut(); showLogin(msg || 'Console verrouillée.'); };
    // On laisse partir une dernière synchronisation avant de fermer la session.
    if (syncT || syncing) pushSync().finally(out); else out();
    return;
  }
  clearSession(); showLogin(msg || 'Console verrouillée.');
}

let idleT = 0;
function armIdle() {
  clearTimeout(idleT);
  const min = db && db.settings.lock;
  if ((KEY || UID) && min > 0) idleT = setTimeout(() => lock('Verrouillée après inactivité.'), min * 60000);
}
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (KEY || UID) armIdle(); }, { passive: true }));
const signedIn = () => !!(KEY || UID);

/* ================= Domaine ================= */
const isRec = it => it.mode === 'abonnement' || it.mode === 'mensuel';
const billable = c => c.status !== 'prospect';
const dueIn = (it, m) => isRec(it) ? it.start <= m && (!it.end || m <= it.end) : it.start === m;
const duesFor = (c, m) => billable(c) ? c.items.filter(it => dueIn(it, m)) : [];
const pk = (it, m) => it.id + '|' + m;
const isPaid = (it, m) => !!db.pay[pk(it, m)];
const client = id => db.clients.find(c => c.id === id);
const softById = id => db.catalog.software.find(s => s.id === id);
const servById = id => db.catalog.services.find(s => s.id === id);
const itemColor = it => it.kind === 'software' ? (softById(it.ref)?.color || '#f2b632') : (CAT_COLOR[it.cat] || '#e4e8ee');
const itemGroup = it => it.kind === 'software' ? it.name.replace(/^Mise en service · /, '') : (it.cat || 'Autres');
// Sous-titre d'une offre : formule, ou type de revenu saisi avec « + Revenu », suivi de la note éventuelle
const itemSub = it => (it.extra ? esc(it.cat || 'Revenu') : MODE_LABEL[it.mode]) + (it.note ? ' · ' + esc(it.note) : '');
const engEnd = it => it.eng > 0 && isRec(it) ? addM(it.start, it.eng - 1) : null;
function avatar(c, cls = '') {
  const ini = (c.name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  let h = 0; for (const ch of c.name || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="av ${cls}" style="--av:${AVS[h % AVS.length]}">${esc(ini)}</span>`;
}
function monthStats(m) {
  let exp = 0, paid = 0, n = 0, np = 0, rec = 0;
  for (const c of db.clients) for (const it of duesFor(c, m)) { exp += it.price; n++; if (isRec(it)) rec += it.price; if (isPaid(it, m)) { paid += it.price; np++; } }
  return { exp, paid, n, np, rec, rest: exp - paid };
}
const mrr = (m = NOW()) => monthStats(m).rec;
function clientMonth(c, m) {
  const d = duesFor(c, m), exp = sum(d, it => it.price), paid = sum(d.filter(it => isPaid(it, m)), it => it.price);
  let st = 'none';
  if (d.length) st = paid >= exp ? 'paid' : m < NOW() ? (paid > 0 ? 'part' : 'late') : (paid > 0 ? 'part' : 'due');
  return { d, exp, paid, st };
}
function overdue(c) {
  const now = NOW(); let total = 0; const months = new Set();
  if (!billable(c)) return { total, months: [] };
  for (const it of c.items) {
    if (!isRec(it)) { if (it.start < now && !isPaid(it, it.start)) { total += it.price; months.add(it.start); } continue; }
    const last = it.end && it.end < now ? it.end : addM(now, -1);
    for (let m = it.start; m <= last; m = addM(m, 1)) if (!isPaid(it, m)) { total += it.price; months.add(m); }
  }
  return { total, months: [...months].sort() };
}
const clientMrr = (c, m = NOW()) => sum(duesFor(c, m).filter(isRec), it => it.price);
const clientPaidTotal = c => sum(Object.keys(db.pay).map(k => k.split('|')), ([id]) => { const it = c.items.find(i => i.id === id); return it ? it.price : 0; });
function log(msg) { db.log.unshift({ t: Date.now(), msg }); db.log = db.log.slice(0, 60); }
function setPaid(it, m, v) { const k = pk(it, m); if (v) db.pay[k] = { d: new Date().toISOString() }; else delete db.pay[k]; }

function waLink(c, text) {
  let p = String(c.phone || '').replace(/\D/g, '');
  if (p.startsWith('00')) p = p.slice(2);
  if (p.length === 10 && p.startsWith('0')) p = '261' + p.slice(1);
  if (p.length === 9) p = '261' + p;
  return p ? `https://wa.me/${p}?text=${encodeURIComponent(text)}` : '';
}
function reminderText(c) {
  const o = overdue(c), cm = clientMonth(c, NOW());
  const amount = o.total + (cm.exp - cm.paid);
  const months = [...new Set([...o.months, ...(cm.exp > cm.paid ? [NOW()] : [])])].map(mLong).join(', ');
  return `Bonjour ${c.name}, petit rappel amical de YAN AGENCY : ${ar(amount)} restent à régler (${months}). Vous pouvez payer par Mobile Money ou virement. Merci et belle journée !`;
}

/* ================= Couches (modales, tiroir, palette) ================= */
const layers = [];
function openLayer(html, cls = '') {
  const ov = document.createElement('div');
  ov.className = 'overlay ' + cls;
  ov.innerHTML = html;
  document.body.appendChild(ov);
  layers.push(ov);
  document.body.style.overflow = 'hidden';
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeLayer(ov); });
  paintIcons(ov);
  requestAnimationFrame(() => { layoutSegs(ov); const f = ov.querySelector('[autofocus], input:not([type=hidden]):not([type=checkbox]), select, button'); f && f.focus({ preventScroll: true }); });
  return ov;
}
function closeLayer(ov = layers[layers.length - 1]) {
  if (!ov || ov.classList.contains('closing')) return Promise.resolve();
  ov.classList.add('closing');
  const i = layers.indexOf(ov); if (i > -1) layers.splice(i, 1);
  if (!layers.length) document.body.style.overflow = '';
  return new Promise(r => setTimeout(() => { ov.remove(); r(); }, reduced ? 0 : 230));
}
function closeAllLayers() { layers.slice().forEach(l => l.remove()); layers.length = 0; document.body.style.overflow = ''; }
function confirmBox(title, text, okLabel = 'Confirmer', danger = true) {
  return new Promise(res => {
    const ov = openLayer(`<div class="modal sm glass" role="dialog" aria-modal="true">
      <div class="modal-h"><h2>${esc(title)}</h2></div>
      <div class="modal-b"><p style="margin:0;color:var(--muted)">${text}</p></div>
      <div class="modal-f"><button class="btn btn-ghost" data-a="no">Annuler</button><button class="btn ${danger ? 'btn-danger' : 'btn-gold'}" data-a="yes">${esc(okLabel)}</button></div></div>`);
    ov.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { closeLayer(ov); res(a === 'yes'); } });
    const obs = new MutationObserver(() => { if (!ov.isConnected) { obs.disconnect(); res(false); } });
    obs.observe(document.body, { childList: true });
  });
}
function toast(msg, tone = '', undo) {
  const t = document.createElement('div');
  t.className = 'toast glass ' + tone;
  t.innerHTML = ic(tone === 'ko' ? 'alert' : tone === 'ok' ? 'check' : 'spark') + `<span>${esc(msg)}</span>` + (undo ? '<button type="button">Annuler</button>' : '');
  $('#toasts').appendChild(t);
  const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); };
  if (undo) t.querySelector('button').onclick = () => { undo(); kill(); };
  setTimeout(kill, undo ? 5000 : 3200);
}
function layoutSegs(root = document) {
  $$('.seg', root).forEach(s => {
    let pill = s.querySelector('.seg-pill');
    if (!pill) { pill = document.createElement('i'); pill.className = 'seg-pill'; s.prepend(pill); }
    const on = s.querySelector('button.on');
    if (on && on.offsetWidth) { pill.style.left = on.offsetLeft + 'px'; pill.style.width = on.offsetWidth + 'px'; pill.style.opacity = 1; } else pill.style.opacity = 0;
  });
}
const seg = (name, opts, val) => `<div class="seg" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === val ? 'on' : ''}">${l}</button>`).join('')}</div>`;
function bindSeg(root, fn) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.seg button'); if (!b || !root.contains(b)) return;
    const s = b.parentElement;
    $$('button', s).forEach(x => x.classList.toggle('on', x === b));
    layoutSegs(s.parentElement);
    fn && fn(s.dataset.seg, b.dataset.v, s);
  });
}
function countUp(root) {
  $$('[data-count]', root).forEach(el => {
    const to = +el.dataset.count, fmt = el.dataset.fmt || 'n';
    const out = v => fmt === 'ar' ? (CUR() === 'EUR' ? NF2.format(Math.round(toDisp(v) * 100) / 100) : NF.format(Math.round(v))) : fmt === 'pct' ? Math.round(v) + ' %' : NF.format(Math.round(v));
    if (reduced || !to) { el.textContent = out(to); return; }
    const t0 = performance.now(), dur = 1100;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = out(to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ================= Navigation ================= */
const ui = { month: NOW(), year: NOW().slice(0, 4), payFilter: 'all', payQ: '', clientQ: '', clientFilter: 'all', quoteQ: '', quoteFilter: 'all', expQ: '', margeBase: 'billed' };
const VIEWS = {
  dashboard: { title: 'Tableau de bord', render: vDashboard },
  clients: { title: 'Clients', render: vClients },
  paiements: { title: 'Paiements', render: vPaiements },
  devis: { title: 'Devis', render: vDevis },
  depenses: { title: 'Dépenses et marge', render: vDepenses },
  catalogue: { title: 'Catalogue', render: vCatalogue },
  parametres: { title: 'Paramètres', render: vParametres },
};
const route = () => { const r = (location.hash.match(/^#\/(\w+)/) || [])[1]; return VIEWS[r] ? r : 'dashboard'; };
function applyCurrencyUI() {
  const c = CUR();
  $$('#curSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === c));
  document.documentElement.style.setProperty('--cur', `'${SYM()}'`);
  requestAnimationFrame(() => layoutSegs($('.top')));
}
function setCurrency(c) {
  if (!db || CUR() === c) return;
  db.settings.currency = c; save();
  render(); refreshDrawer();
  toast(c === 'EUR' ? `Montants en euros · 1 € = ${NF.format(RATE())} Ar` : 'Montants en ariary', 'ok');
}
function render() {
  if (!db) return;
  applyCurrencyUI();
  const r = route(), old = $('#view');
  // Nouvel élément à chaque rendu : les écouteurs des vues précédentes disparaissent avec l'ancien
  // (sinon un clic sur un interrupteur se déclenchait une fois par mois consulté).
  const v = old.cloneNode(false);
  old.replaceWith(v);
  $$('#sideNav a').forEach(a => a.classList.toggle('on', a.dataset.view === r));
  $('#topTitle').textContent = VIEWS[r].title;
  $('#topKicker').textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  VIEWS[r].render(v);
  paintIcons(v);
  requestAnimationFrame(() => { layoutSegs(v); countUp(v); setTimeout(animateArcs, 40); });
  refreshChrome();
  $('#app').classList.remove('menu-open');
}
function refreshChrome() {
  $('#navCountClients').textContent = db.clients.filter(c => c.status === 'actif').length || '';
  $('#navCountLate').textContent = db.clients.filter(c => overdue(c).total > 0).length || '';
  $('#navCountQuotes').textContent = db.quotes.filter(qOpen).length || '';
  const m = mrr();
  $('#sideMrr').innerHTML = `<p>Récurrent mensuel</p><strong class="gold num">${ar(m)}</strong><small>Annuel projeté : ${arShort(m * 12)} ${SYM()}</small>`;
}
function enterApp() {
  $('#login').hidden = true;
  $('#app').hidden = false;
  paintIcons($('#app'));
  syncThemeIcon();
  $('#syncState').hidden = !CLOUD_ON;
  if (CLOUD_ON) setSync(syncT || syncing ? 'pending' : 'ok');
  armIdle();
  render();
}

/* ================= Vue : Tableau de bord ================= */
function vDashboard(v) {
  if (!db.clients.length) {
    v.innerHTML = `<div class="empty glass">
      <div class="empty-ic">${ic('spark')}</div>
      <h2>Bienvenue dans votre console</h2>
      <p>Ajoutez votre premier client : logiciels (abonnement ou vente), prestations de community management, tarifs. Le tableau de bord se remplit tout seul.</p>
      <div class="acts"><button class="btn btn-gold" data-act="new">${ic('plus')}Ajouter un client</button><button class="btn" data-act="demo">${ic('zap')}Explorer avec des données de démo</button></div></div>`;
    v.querySelector('[data-act=new]').onclick = () => wizard();
    v.querySelector('[data-act=demo]').onclick = loadDemo;
    return;
  }
  const now = NOW(), prev = addM(now, -1);
  const S = monthStats(now), Sp = monthStats(prev);
  const m0 = S.rec, m1 = Sp.rec, growth = m1 ? (m0 - m1) / m1 * 100 : 0;
  const late = db.clients.map(c => ({ c, o: overdue(c) })).filter(x => x.o.total > 0).sort((a, b) => b.o.total - a.o.total);
  const lateTotal = sum(late, x => x.o.total);
  const year = now.slice(0, 4);
  let ytd = 0; for (let m = year + '-01'; m <= now; m = addM(m, 1)) ytd += monthStats(m).paid;
  const active = db.clients.filter(c => c.status === 'actif');
  const spark = Array.from({ length: 6 }, (_, i) => mrr(addM(now, i - 5)));
  const pct = S.exp ? S.paid / S.exp * 100 : 0;

  v.innerHTML = `
  <div class="kpis stagger">
    ${kpi('repeat', 'Récurrent mensuel (MRR)', m0, 'ar', `<span class="delta ${growth >= 0 ? 'up' : 'down'}">${ic(growth >= 0 ? 'trend' : 'trendDown')}${growth >= 0 ? '+' : ''}${growth.toFixed(1).replace('.', ',')} %</span> vs ${mShort(prev)}`, sparkSvg(spark))}
    ${kpi('wallet', 'Encaissé ce mois', S.paid, 'ar', `sur ${ar(S.exp)} attendus · ${Math.round(pct)} %`, '', '#2fd47e', 'rgba(47,212,126,.25)')}
    ${kpi('alert', 'Impayés en retard', lateTotal, 'ar', late.length ? `${late.length} client${late.length > 1 ? 's' : ''} à relancer` : 'Aucun retard, bravo', '', '#ff5470', 'rgba(255,84,112,.22)')}
    ${kpi('users', 'Clients actifs', active.length, 'n', `Encaissé ${year} : ${arShort(ytd)} ${SYM()}`, '', '#6fa4ff', 'rgba(31,95,191,.3)')}
  </div>
  <div class="dash">
    <div class="dash-col stagger">
      <div class="card glass" id="revCard">${revCardHtml()}</div>
      <div class="card glass">
        <div class="card-h"><h2>${ic('spark')} Analyse intelligente</h2><small>mise à jour en direct</small></div>
        <ul class="list">${insights().map(x => `<li class="row"><span class="kpi-ic" style="color:${x.c}">${ic(x.i)}</span><div class="row-main ins" style="white-space:normal"><span>${x.t}</span></div></li>`).join('')}</ul>
      </div>
      <div class="card glass">
        <div class="card-h"><h2>Meilleurs clients</h2><a class="btn btn-sm btn-ghost" href="#/clients">Tous ${ic('right')}</a></div>
        <ul class="list">${db.clients.filter(billable).map(c => ({ c, v: clientMrr(c) })).sort((a, b) => b.v - a.v).slice(0, 5).map(({ c, v: val }) => `
          <li class="row" data-open="${c.id}" style="cursor:pointer">${avatar(c)}<div class="row-main"><b>${esc(c.name)}</b><small>${esc(c.company || c.sector || '')}</small></div>
          <div class="row-end"><b class="num">${ar(val)}</b><small class="muted" style="display:block;font-size:11.5px">/ mois</small></div></li>`).join('')}</ul>
      </div>
    </div>
    <div class="dash-col stagger">
      <div class="card glass">
        <div class="card-h"><h2>Recouvrement · ${esc(mLong(now))}</h2></div>
        <div class="donut-wrap">${ringSvg(pct)}
          <div style="flex:1;display:flex;flex-direction:column;gap:10px">
            <div><small class="muted">Encaissé</small><div class="num" style="font-size:18px;color:var(--ok)">${ar(S.paid)}</div></div>
            <div><small class="muted">Reste à encaisser</small><div class="num" style="font-size:18px;color:${S.rest ? 'var(--ko)' : 'var(--muted)'}">${ar(S.rest)}</div></div>
            <a class="btn btn-sm" href="#/paiements">${ic('calendar')}Pointer les paiements</a>
          </div></div>
      </div>
      <div class="card glass">
        <div class="card-h"><h2>Répartition du récurrent</h2></div>
        ${donutSvg()}
      </div>
      <div class="card glass" id="mixCard">${mixCardHtml()}</div>
      <div class="card glass">
        <div class="card-h"><h2>À relancer</h2><small>${late.length}</small></div>
        ${late.length ? `<ul class="list">${late.slice(0, 6).map(({ c, o }) => `
          <li class="row">${avatar(c)}<div class="row-main" data-open="${c.id}" style="cursor:pointer"><b>${esc(c.name)}</b><small>${o.months.length} mois · depuis ${esc(mShort(o.months[0]))}</small></div>
          <div class="row-end"><b class="num" style="color:var(--ko)">${ar(o.total)}</b></div>
          ${waLink(c, '') ? `<a class="icon-btn sm btn-wa" target="_blank" rel="noopener" href="${esc(waLink(c, reminderText(c)))}" aria-label="Relancer sur WhatsApp">${ic('wa')}</a>` : ''}</li>`).join('')}</ul>`
          : `<div class="mini-empty">${ic('check')} Tous les clients sont à jour.</div>`}
      </div>
      <div class="card glass">
        <div class="card-h"><h2>Échéances à venir</h2><small>60 jours</small></div>
        ${upcomingHtml()}
      </div>
    </div>
  </div>`;
  v.querySelectorAll('[data-open]').forEach(el => el.addEventListener('click', () => openClient(el.dataset.open)));
  bindRevCard(v);
}
/* Carte « Revenus » : une année complète (janvier → décembre), navigable d'une année à l'autre */
function yearBounds() {
  const cur = +NOW().slice(0, 4);
  let min = cur;
  for (const c of db.clients) {
    if (okMonth(c.since)) min = Math.min(min, +c.since.slice(0, 4));
    for (const it of c.items) if (okMonth(it.start)) min = Math.min(min, +it.start.slice(0, 4));
  }
  return { min, max: cur + 2 };
}
function yearStats(y) {
  const now = NOW(), r = { exp: 0, paid: 0, rec: 0, due: 0, duePaid: 0, future: 0 };
  for (let i = 1; i <= 12; i++) {
    const m = y + '-' + String(i).padStart(2, '0'), s = monthStats(m);
    r.exp += s.exp; r.paid += s.paid; r.rec += s.rec;
    if (m <= now) { r.due += s.exp; r.duePaid += s.paid; } else r.future += s.exp;
  }
  r.rest = r.due - r.duePaid; r.one = r.exp - r.rec;
  return r;
}
function revCardHtml() {
  const y = ui.year, cur = NOW().slice(0, 4), b = yearBounds(), s = yearStats(y);
  const pct = s.due ? Math.round(s.duePaid / s.due * 100) : 0;
  const sub = y < cur ? 'Année terminée' : y > cur ? 'Prévision : contrats en cours' : 'Mois écoulés + prévision jusqu’à décembre';
  return `
    <div class="card-h rev-h">
      <div><h2>Revenus ${esc(y)}</h2><small>${sub}</small></div>
      <div class="year-nav">
        <button class="icon-btn sm" data-year="-1" aria-label="Année précédente" ${+y <= b.min ? 'disabled' : ''}>${ic('left')}</button>
        <b class="num">${esc(y)}</b>
        <button class="icon-btn sm" data-year="1" aria-label="Année suivante" ${+y >= b.max ? 'disabled' : ''}>${ic('right')}</button>
        ${y !== cur ? `<button class="btn btn-sm btn-ghost" data-year="0">${esc(cur)}</button>` : ''}
      </div>
    </div>
    <div class="rev-body">
      <div class="year-stats">
        <div><small>Attendu ${esc(y)}</small><b class="num">${ar(s.exp)}</b><em>récurrent ${arShort(s.rec)} ${SYM()} · ponctuel ${arShort(s.one)} ${SYM()}</em></div>
        <div><small>Encaissé</small><b class="num" style="color:var(--ok)">${ar(s.paid)}</b><em>${s.due ? pct + ' % des échéances passées' : '—'}</em></div>
        <div><small>Reste à encaisser</small><b class="num" style="color:${s.rest ? 'var(--ko)' : 'var(--muted)'}">${ar(s.rest)}</b><em>échéances jusqu’à aujourd’hui</em></div>
        <div><small>À venir</small><b class="num" style="color:#6fa4ff">${ar(s.future)}</b><em>${s.future ? 'mois restants de ' + esc(y) : 'aucun mois à venir'}</em></div>
      </div>
      <div class="chart-legend"><span><i style="background:var(--metal-or)"></i>Encaissé</span><span><i style="background:rgba(242,182,50,.22);border:1px solid rgba(242,182,50,.5)"></i>Attendu</span><span><i style="background:rgba(111,164,255,.15);border:1px dashed #6fa4ff"></i>Prévision</span><span><i style="background:#6fa4ff"></i>MRR</span></div>
      <div class="chart" id="chart">${chartSvg()}<div class="chart-tip glass" id="chartTip"></div></div>
    </div>`;
}
function bindRevCard(v) {
  const card = $('#revCard', v); if (!card) return;
  bindChart(card);
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-year]'); if (!b || b.disabled) return;
    const d = +b.dataset.year, cur = NOW().slice(0, 4);
    ui.year = d === 0 ? cur : String(+ui.year + d);
    card.innerHTML = revCardHtml();
    bindChart(card);
    drawMix();                                           // la répartition suit l'année choisie
  });
  const mix = $('#mixCard', v);
  if (mix) bindSeg(mix, (k, val) => { if (k === 'mixv') ui.mixView = val; if (k === 'mixb') ui.mixBase = val; drawMix(); });
}

/* Répartition de l'activité : sites web, logiciels, prestations (année de la carte Revenus) */
const MIX = [
  { key: 'site', label: 'Sites web', color: '#4fd1e8' },
  { key: 'soft', label: 'Logiciels', color: '#f2b632' },
  { key: 'serv', label: 'Prestations', color: '#b28cff' },
];
const mixKey = it => it.kind === 'software' ? 'soft' : it.cat === 'Site web' ? 'site' : 'serv';
function mixStats(y, onlyOneShot, paidOnly) {
  const g = { site: { one: 0, rec: 0 }, soft: { one: 0, rec: 0 }, serv: { one: 0, rec: 0 } };
  for (const c of db.clients) {
    if (!billable(c)) continue;
    for (const it of c.items) {
      const rec = isRec(it);
      if (onlyOneShot && rec) continue;
      for (let i = 1; i <= 12; i++) {
        const m = y + '-' + String(i).padStart(2, '0');
        if (!dueIn(it, m) || (paidOnly && !isPaid(it, m))) continue;
        g[mixKey(it)][rec ? 'rec' : 'one'] += it.price;
      }
    }
  }
  const rows = MIX.map(d => ({ ...d, one: g[d.key].one, rec: g[d.key].rec, v: g[d.key].one + g[d.key].rec }));
  return { rows, tot: sum(rows, r => r.v) };
}
function mixCardHtml() {
  const view = ui.mixView || 'oneshot', base = ui.mixBase || 'billed', y = ui.year;
  const { rows, tot } = mixStats(y, view === 'oneshot', base === 'paid');
  const shown = rows.filter(r => r.v > 0).sort((a, b) => b.v - a.v);
  // Arrondi au plus fort reste : les pourcentages affichés totalisent toujours 100 %
  const raw = shown.map(r => tot ? r.v / tot * 100 : 0), base100 = raw.map(Math.floor);
  let left = tot ? 100 - sum(base100) : 0;
  raw.map((x, i) => [x - base100[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { base100[i]++; left--; } });
  const pctOf = new Map(shown.map((r, i) => [r.key, base100[i]]));
  const pctKey = k => pctOf.get(k) || 0;
  let acc = 0;
  const arcs = shown.map(r => { const p = r.v / tot * 100, g = shown.length > 1 ? .8 : 0; const s = `<circle class="seg-arc" cx="21" cy="21" r="15.915" fill="none" stroke="${r.color}" stroke-width="5" stroke-dasharray="0 100" data-dash="${Math.max(0, p - g)} ${100 - Math.max(0, p - g)}" stroke-dashoffset="${-acc}" stroke-linecap="${shown.length > 1 ? 'round' : 'butt'}"/>`; acc += p; return s; }).join('');
  const what = view === 'oneshot' ? 'ventes ponctuelles' : 'chiffre d’affaires total';
  return `
    <div class="card-h mix-h"><div><h2>Répartition de l’activité</h2><small>${what} · ${base === 'paid' ? 'encaissé' : 'facturé'} en ${esc(y)}</small></div></div>
    <div class="mix-ctrl">${seg('mixv', [['oneshot', 'Ponctuel'], ['all', 'Toute l’activité']], view)}${seg('mixb', [['billed', 'Facturé'], ['paid', 'Encaissé']], base)}</div>
    <div class="mix-body mix-${view}">
      ${tot ? `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.915" fill="none" stroke="var(--line)" stroke-width="5"/>${arcs}</svg>
          <div class="donut-c"><div><b class="num">${arShort(tot)}</b><small>${SYM()} · ${esc(y)}</small></div></div></div>
        <ul class="legend">${shown.map(r => `<li><i style="background:${r.color};box-shadow:0 0 8px ${r.color}"></i><span>${r.label}</span><b class="num">${pctKey(r.key)} %</b></li>`).join('')}</ul></div>
        <div class="mix-bars">${rows.map(r => `
          <div class="mix-row">
            <div class="mix-row-h"><span><i style="background:${r.color}"></i>${r.label}</span><b class="num">${ar(r.v)}</b></div>
            <div class="mix-track"><i class="mix-rec" style="--w:${tot ? r.rec / tot * 100 : 0}%;background:${r.color}"></i><i class="mix-one" style="--w:${tot ? r.one / tot * 100 : 0}%;background:${r.color}"></i></div>
            ${view === 'all' && r.v ? `<small class="muted">${Math.round(r.rec / r.v * 100)} % récurrent · ${Math.round(r.one / r.v * 100)} % ponctuel</small>` : ''}
          </div>`).join('')}
          ${view === 'all' ? '<div class="mix-key"><span><i class="k-rec"></i>Récurrent</span><span><i class="k-one"></i>Ponctuel</span></div>' : ''}
        </div>`
      : `<div class="mini-empty">Aucun montant ${base === 'paid' ? 'encaissé' : 'facturé'} en ${esc(y)}${view === 'oneshot' ? ' sur des ventes ponctuelles' : ''}.</div>`}
    </div>`;
}
function drawMix() {
  const card = $('#mixCard'); if (!card) return;
  card.innerHTML = mixCardHtml();
  paintIcons(card);
  requestAnimationFrame(() => { layoutSegs(card); setTimeout(animateArcs, 40); });
}
function kpi(i, label, val, fmt, sub, extra = '', tc = '', tint = '') {
  return `<div class="kpi glass" style="${tc ? `--tc:${tc};` : ''}${tint ? `--tint:${tint}` : ''}">
    <div class="kpi-top"><span class="kpi-ic">${ic(i)}</span>${esc(label)}</div>
    <div class="kpi-val num"><span data-count="${val}" data-fmt="${fmt}">0</span>${fmt === 'ar' ? `<small>${SYM()}</small>` : ''}</div>
    <div class="kpi-sub">${sub}</div>${extra ? `<div class="spark">${extra}</div>` : ''}</div>`;
}
function sparkSvg(vals) {
  const max = Math.max(...vals, 1), min = Math.min(...vals), w = 90, h = 34;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * w, h - 4 - ((v - min) / ((max - min) || 1)) * (h - 8)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="spg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2b632" stop-opacity=".4"/><stop offset="1" stop-color="#f2b632" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L${w} ${h} L0 ${h} Z" fill="url(#spg)" stroke="none"/><path class="line" d="${d}" stroke="#f2b632" stroke-width="2" fill="none"/></svg>`;
}
function chartMonths() { return Array.from({ length: 12 }, (_, i) => ui.year + '-' + String(i + 1).padStart(2, '0')); }
function chartSvg() {
  const ms = chartMonths(), now = NOW(), st = ms.map(monthStats);
  const W = 720, H = 250, L = 46, B = 26, T = 10, iw = W - L - 6, ih = H - B - T;
  const max = Math.max(1, ...st.map(s => Math.max(s.exp, s.rec))) * 1.15;
  const y = v => T + ih - v / max * ih, bw = iw / ms.length, w = Math.min(34, bw * .56);
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = max / 4 * i, yy = y(v); g += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${i ? '3 5' : ''}"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--faint)">${arShort(v)}</text>`; }
  let bars = '', lbl = '', hit = '';
  ms.forEach((m, i) => {
    const s = st[i], x = L + bw * i + (bw - w) / 2, fut = m > now, delay = (i * 0.05).toFixed(2);
    const he = Math.max(0, ih - (y(s.exp) - T)), hp = Math.max(0, ih - (y(s.paid) - T));
    bars += fut
      ? `<rect class="bar" style="animation-delay:${delay}s" x="${x}" y="${y(s.exp)}" width="${w}" height="${he}" rx="8" fill="rgba(111,164,255,.08)" stroke="rgba(111,164,255,.55)" stroke-dasharray="4 4"/>`
      : `<rect class="bar" style="animation-delay:${delay}s" x="${x}" y="${y(s.exp)}" width="${w}" height="${he}" rx="8" fill="rgba(242,182,50,.14)" stroke="rgba(242,182,50,.4)"/>
         <rect class="bar" style="animation-delay:${(+delay + .15).toFixed(2)}s" x="${x + 3}" y="${y(s.paid)}" width="${w - 6}" height="${hp}" rx="6" fill="url(#gBar)"/>`;
    lbl += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${m === now ? 'var(--or)' : 'var(--faint)'}" font-weight="${m === now ? 600 : 400}">${mShort(m)}</text>`;
    hit += `<rect data-i="${i}" x="${L + bw * i}" y="${T}" width="${bw}" height="${ih}" fill="transparent"/>`;
  });
  const pts = ms.map((m, i) => [L + bw * i + bw / 2, y(st[i].rec)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const dots = pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="var(--bg)" stroke="#6fa4ff" stroke-width="2"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gBar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#b07a16"/></linearGradient></defs>
    ${g}${bars}<path class="line" d="${line}" fill="none" stroke="#6fa4ff" stroke-width="2.2" stroke-linejoin="round"/>${dots}${lbl}<g class="hits">${hit}</g></svg>`;
}
function bindChart(v) {
  const ch = $('#chart', v); if (!ch) return;
  const tip = $('#chartTip', v), ms = chartMonths();
  ch.addEventListener('mousemove', e => {
    const r = e.target.closest('[data-i]'); if (!r) { tip.classList.remove('on'); return; }
    const m = ms[+r.dataset.i], s = monthStats(m), fut = m > NOW();
    tip.innerHTML = `<b style="text-transform:capitalize">${esc(mLong(m))}${fut ? ' · prévision' : ''}</b>Attendu : ${ar(s.exp)}<br>${fut ? '' : `Encaissé : <span style="color:var(--ok)">${ar(s.paid)}</span><br>`}MRR : ${ar(s.rec)}`;
    const b = ch.getBoundingClientRect();
    let x = e.clientX - b.left + 14; if (x > b.width - 180) x -= 200;
    tip.style.left = x + 'px'; tip.style.top = Math.max(0, e.clientY - b.top - 50) + 'px';
    tip.classList.add('on');
  });
  ch.addEventListener('mouseleave', () => tip.classList.remove('on'));
}
function ringSvg(pct) {
  const r = 52, c = 2 * Math.PI * r, off = c * (1 - Math.min(100, pct) / 100);
  const col = pct >= 90 ? '#2fd47e' : pct >= 50 ? '#f2b632' : '#ff5470';
  return `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/>
    <circle class="ring-v" cx="60" cy="60" r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${off}" style="filter:drop-shadow(0 0 6px ${col})"/></svg>
    <div class="ring-c"><div><b class="num" data-count="${Math.round(pct)}" data-fmt="pct">0</b><small>encaissé</small></div></div></div>`;
}
function donutSvg() {
  const now = NOW(), groups = {};
  for (const c of db.clients) for (const it of duesFor(c, now).filter(isRec)) {
    const g = itemGroup(it); groups[g] = groups[g] || { v: 0, c: itemColor(it) }; groups[g].v += it.price;
  }
  // Les offres à 0 Ar n'ont pas de part : sans ce filtre, leur arc vide s'affichait comme un point.
  const arr = Object.entries(groups).filter(([, g]) => g.v > 0).sort((a, b) => b[1].v - a[1].v), tot = sum(arr, x => x[1].v);
  if (!tot) return '<div class="mini-empty">Aucun revenu récurrent ce mois.</div>';
  let acc = 0;
  const arcs = arr.map(([, g]) => { const p = g.v / tot * 100; const s = `<circle class="seg-arc" cx="21" cy="21" r="15.915" fill="none" stroke="${g.c}" stroke-width="5" stroke-dasharray="0 100" data-dash="${Math.max(0, p - .8)} ${100 - Math.max(0, p - .8)}" stroke-dashoffset="${-acc}" stroke-linecap="round"/>`; acc += p; return s; }).join('');
  return `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.915" fill="none" stroke="var(--line)" stroke-width="5"/>${arcs}</svg>
    <div class="donut-c"><div><b class="num">${arShort(tot)}</b><small>${SYM()} / mois</small></div></div></div>
    <ul class="legend">${arr.map(([n, g]) => `<li><i style="background:${g.c};box-shadow:0 0 8px ${g.c}"></i><span>${esc(n)}</span><b class="num">${Math.round(g.v / tot * 100)} %</b></li>`).join('')}</ul></div>`;
}
function insights() {
  const now = NOW(), out = [];
  const m0 = mrr(now), m1 = mrr(addM(now, -1)), m3 = mrr(addM(now, 3));
  if (m1 && m0 !== m1) out.push(m0 > m1 ? { i: 'trend', c: 'var(--ok)', t: `Récurrent en hausse de <b>${ar(m0 - m1)}</b> par rapport au mois dernier.` } : { i: 'trendDown', c: 'var(--ko)', t: `Récurrent en baisse de <b>${ar(m1 - m0)}</b> vs le mois dernier : vérifiez les arrêts.` });
  const S = monthStats(now);
  if (S.rest > 0) { const n = db.clients.filter(c => { const x = clientMonth(c, now); return x.exp > x.paid; }).length; out.push({ i: 'wallet', c: 'var(--or)', t: `Il reste <b>${ar(S.rest)}</b> à encaisser ce mois-ci, chez ${n} client${n > 1 ? 's' : ''}.` }); }
  else if (S.exp) out.push({ i: 'check', c: 'var(--ok)', t: `Tout ${esc(mLong(now))} est encaissé : ${ar(S.paid)}.` });
  const late2 = db.clients.filter(c => overdue(c).months.length >= 2);
  if (late2.length) out.push({ i: 'alert', c: 'var(--ko)', t: `<b>${late2.length}</b> client${late2.length > 1 ? 's ont' : ' a'} 2 mois de retard ou plus : ${late2.slice(0, 3).map(c => esc(c.name)).join(', ')}. Relance WhatsApp conseillée.` });
  const top = db.clients.map(c => ({ c, v: clientMrr(c) })).sort((a, b) => b.v - a.v)[0];
  if (top && m0 && top.v / m0 > .3) out.push({ i: 'target', c: 'var(--warn)', t: `${esc(top.c.name)} pèse <b>${Math.round(top.v / m0 * 100)} %</b> du récurrent : diversifier limite le risque.` });
  const cmNoSoft = db.clients.filter(c => c.status === 'actif' && c.items.some(i => i.kind === 'service') && !c.items.some(i => i.kind === 'software'));
  if (cmNoSoft.length) out.push({ i: 'zap', c: '#b28cff', t: `${cmNoSoft.length} client${cmNoSoft.length > 1 ? 's' : ''} en prestations sans logiciel : proposez Octo ou Orbit (+${ar(250000 * cmNoSoft.length)}/mois possible).` });
  const softNoCm = db.clients.filter(c => c.status === 'actif' && c.items.some(i => i.kind === 'software') && !c.items.some(i => i.kind === 'service' && i.cat === 'Community management'));
  if (softNoCm.length) out.push({ i: 'mega', c: '#ff6b9a', t: `${softNoCm.length} client${softNoCm.length > 1 ? 's' : ''} logiciel sans community management : offre Présence à ${ar(250000)} à proposer.` });
  if (db.expenses.length) { const P = profitStats(now.slice(0, 4), false); out.push({ i: P.margin < 0 ? 'alert' : 'pie', c: P.margin < 0 ? 'var(--ko)' : 'var(--ok)', t: `Marge nette ${now.slice(0, 4)} : <b>${ar(P.margin)}</b>${P.rev ? ` (${Math.round(P.rate)} % du chiffre d’affaires)` : ''}, après ${ar(P.exp)} de dépenses.` }); }
  out.push({ i: 'spark', c: '#6fa4ff', t: `Prévision : <b>${ar(m3)}</b> de récurrent en ${esc(mLong(addM(now, 3)))}, soit ${arShort(m0 * 12)} ${SYM()} sur 12 mois au rythme actuel.` });
  return out.slice(0, 6);
}
function upcomingHtml() {
  const now = NOW(), lim = addM(now, 2), ev = [];
  for (const c of db.clients) {
    if (!billable(c)) continue;
    for (const it of c.items) {
      const e = engEnd(it);
      if (e && e >= now && e <= lim && !it.end) ev.push({ m: e, c, t: `Fin d'engagement · ${it.name}`, tone: 'warn' });
      if (!isRec(it) && it.start > now && it.start <= lim) ev.push({ m: it.start, c, t: `${it.name} · ${ar(it.price)}`, tone: 'info' });
    }
  }
  ev.sort((a, b) => a.m.localeCompare(b.m));
  if (!ev.length) return '<div class="mini-empty">Rien de prévu dans les 60 jours.</div>';
  return `<ul class="list">${ev.slice(0, 6).map(x => `<li class="row" data-open="${x.c.id}" style="cursor:pointer"><span class="pill ${x.tone} nodot" style="text-transform:capitalize">${esc(mShort(x.m))}</span><div class="row-main"><b>${esc(x.c.name)}</b><small>${esc(x.t)}</small></div></li>`).join('')}</ul>`;
}
// Anneau et donut : valeur finale posée après le premier affichage, pour déclencher la transition
function animateArcs() {
  $$('.ring-v[data-off]').forEach(el => { el.style.strokeDashoffset = el.dataset.off; el.removeAttribute('data-off'); });
  $$('.seg-arc[data-dash]').forEach(el => { el.style.strokeDasharray = el.dataset.dash; el.removeAttribute('data-dash'); });
  $$('.mix-track i').forEach(el => { el.style.width = el.style.getPropertyValue('--w'); });
}

/* ================= Vue : Clients ================= */
function vClients(v) {
  if (!db.clients.length) { vDashboard(v); return; }
  v.innerHTML = `<div class="toolbar">
      <label class="search-in">${ic('search')}<input class="input" id="cq" placeholder="Rechercher un client, un secteur, un logiciel…" value="${esc(ui.clientQ)}"></label>
      ${seg('cf', [['all', 'Tous'], ['actif', 'Actifs'], ['late', 'En retard'], ['prospect', 'Prospects'], ['termine', 'Terminés']], ui.clientFilter)}</div>
    <div class="cgrid stagger" id="cgrid"></div>`;
  const draw = () => {
    const q = ui.clientQ.toLowerCase();
    const list = db.clients.filter(c => {
      if (ui.clientFilter === 'late' ? !(overdue(c).total > 0) : ui.clientFilter !== 'all' && c.status !== ui.clientFilter) return false;
      return !q || [c.name, c.company, c.sector, c.city, c.phone, ...c.items.map(i => i.name)].join(' ').toLowerCase().includes(q);
    }).sort((a, b) => clientMrr(b) - clientMrr(a) || a.name.localeCompare(b.name));
    $('#cgrid', v).innerHTML = list.length ? list.map(cardHtml).join('') : '<div class="mini-empty" style="grid-column:1/-1">Aucun client ne correspond.</div>';
  };
  draw();
  $('#cq', v).addEventListener('input', e => { ui.clientQ = e.target.value; draw(); });
  bindSeg(v, (k, val) => { ui.clientFilter = val; draw(); });
  $('#cgrid', v).addEventListener('click', e => { const c = e.target.closest('[data-cid]'); if (c) openClient(c.dataset.cid); });
  $('#cgrid', v).addEventListener('mousemove', e => { const c = e.target.closest('.ccard'); if (!c) return; const b = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - b.left + 'px'); c.style.setProperty('--my', e.clientY - b.top + 'px'); });
}
function cardHtml(c) {
  const o = overdue(c), [sl, st] = STATUS[c.status], val = clientMrr(c);
  const tags = c.items.filter(i => !i.end || i.end >= NOW()).slice(0, 5).map(i => `<span class="tag"><i style="background:${itemColor(i)}"></i>${esc(i.name.replace(/^Réseaux sociaux · /, 'CM · '))}</span>`).join('');
  const one = sum(c.items.filter(i => !isRec(i)), i => i.price);
  return `<article class="ccard glass" data-cid="${c.id}" tabindex="0">
    <div class="ccard-h">${avatar(c)}<div class="row-main"><b>${esc(c.name)}</b><small>${esc([c.sector, c.city].filter(Boolean).join(' · ') || 'Client')}</small></div>
      <span class="pill ${st}">${sl}</span></div>
    <div class="ccard-tags">${tags || '<small class="muted">Aucune offre pour l’instant</small>'}</div>
    <div class="ccard-f"><div><small>Récurrent</small><b class="num gold">${ar(val)}</b></div>
      ${o.total ? `<div style="text-align:right"><small>En retard</small><b class="num" style="color:var(--ko);font-size:14px">${ar(o.total)}</b></div>` : `<div style="text-align:right"><small>Ponctuel</small><b class="num" style="font-size:14px">${ar(one)}</b></div>`}</div>
  </article>`;
}

/* ================= Tiroir client ================= */
function openClient(id) {
  const c = client(id); if (!c) return;
  const existing = layers.find(l => l.dataset.drawer);
  const ov = existing || openLayer('<div class="drawer glass" role="dialog" aria-modal="true"></div>', 'drawer-wrap');
  ov.dataset.drawer = id;
  drawDrawer(ov, c);
}
function drawDrawer(ov, c) {
  const o = overdue(c), [sl, st] = STATUS[c.status], now = NOW();
  const soft = c.items.filter(i => i.kind === 'software'), serv = c.items.filter(i => i.kind === 'service');
  const year = ui.month.slice(0, 4);
  const itemRow = it => {
    const e = engEnd(it), stopped = it.end && it.end < now;
    return `<li class="row" style="${stopped ? 'opacity:.55' : ''}"><span class="dot" style="color:${itemColor(it)};background:${itemColor(it)}"></span>
      <div class="row-main"><b>${esc(it.name)}</b><small>${itemSub(it)} · ${isRec(it) ? 'depuis' : 'en'} ${esc(mLong(it.start))}${e ? ` · engagement jusqu'à ${esc(mShort(e))} ${e.slice(0, 4)}` : ''}${it.end ? ` · arrêté ${esc(mShort(it.end))} ${it.end.slice(0, 4)}` : ''}</small></div>
      <div class="row-end"><b class="num">${ar(it.price)}</b><small class="muted" style="display:block;font-size:11px">${isRec(it) ? '/ mois' : 'une fois'}</small></div>
      <button class="icon-btn sm" data-edit="${it.id}" aria-label="Modifier">${ic('edit')}</button></li>`;
  };
  $('.drawer', ov).innerHTML = `
    <div class="drawer-hero">
      <div class="drawer-hero-top">${avatar(c, 'lg')}<div class="row-main"><h2>${esc(c.name)}</h2><small class="muted">${esc([c.company, c.sector, c.city].filter(Boolean).join(' · '))}</small><div style="margin-top:6px"><span class="pill ${st}">${sl}</span></div></div>
        <button class="icon-btn" data-a="close" aria-label="Fermer">${ic('x')}</button></div>
      <div class="drawer-stats">
        <div><small>Récurrent</small><b class="num gold">${ar(clientMrr(c))}</b></div>
        <div><small>Encaissé total</small><b class="num" style="color:var(--ok)">${ar(clientPaidTotal(c))}</b></div>
        <div><small>En retard</small><b class="num" style="color:${o.total ? 'var(--ko)' : 'var(--muted)'}">${ar(o.total)}</b></div>
      </div>
    </div>
    <div class="drawer-b">
      <section class="drawer-sec"><h3>${ic('calendar')} Calendrier ${year}</h3>${calHtml(c, year, null)}</section>
      <section class="drawer-sec"><h3>${ic('cpu')} Logiciels <button class="btn btn-sm" data-add="software">${ic('plus')}Ajouter</button></h3>
        ${soft.length ? `<ul class="list">${soft.map(itemRow).join('')}</ul>` : '<div class="mini-empty">Aucun logiciel.</div>'}</section>
      <section class="drawer-sec"><h3>${ic('mega')} Prestations <button class="btn btn-sm" data-add="service">${ic('plus')}Ajouter</button></h3>
        ${serv.length ? `<ul class="list">${serv.map(itemRow).join('')}</ul>` : '<div class="mini-empty">Aucune prestation.</div>'}</section>
      <section class="drawer-sec"><h3>${ic('pie')} Rentabilité ${esc(ui.year)} <button class="btn btn-sm" data-a="expense">${ic('plus')}Dépense</button></h3>
        ${(() => { const P = profitStats(ui.year, false), s = P.clients[c.id] || { rev: 0, exp: 0 }, m = s.rev - s.exp, xs = db.expenses.filter(x => x.clientId === c.id && yearMonths(ui.year).some(mm => expIn(x, mm)));
          return `<div class="drawer-stats" style="margin:0 0 10px"><div><small>CA facturé</small><b class="num">${ar(s.rev)}</b></div><div><small>Dépenses</small><b class="num" style="color:${s.exp ? 'var(--ko)' : 'var(--muted)'}">${ar(s.exp)}</b></div><div><small>Marge${s.rev ? ' · ' + marginPct(s.rev, s.exp) + ' %' : ''}</small><b class="num" style="color:${m < 0 ? 'var(--ko)' : 'var(--ok)'}">${ar(m)}</b></div></div>`
            + (xs.length ? `<ul class="list">${xs.map(x => expenseRow(x, ui.year)).join('')}</ul>` : '<div class="mini-empty">Aucune dépense rattachée à ce client.</div>'); })()}</section>
      <section class="drawer-sec"><h3>${ic('file')} Devis <button class="btn btn-sm" data-a="quote">${ic('plus')}Nouveau devis</button></h3>
        ${(() => { const qs = db.quotes.filter(q => q.clientId === c.id).sort((a, b) => (b.created || 0) - (a.created || 0)); return qs.length ? `<ul class="list">${qs.map(q => { const [l, s] = QLABEL[qState(q)], t = qTotals(q); return `<li class="row" data-qopen="${q.id}" style="cursor:pointer"><div class="row-main"><b>${esc(q.num)}</b><small>${esc(dateFr(q.date))} · ${qTotalsTxt(t)}</small></div><span class="pill ${s}">${l}</span></li>`; }).join('')}</ul>` : '<div class="mini-empty">Aucun devis.</div>'; })()}</section>
      <section class="drawer-sec"><h3>${ic('users')} Coordonnées</h3><div class="info-grid">
        <div><small>Téléphone / WhatsApp</small>${esc(c.phone || '—')}</div><div><small>E-mail</small>${esc(c.email || '—')}</div>
        <div><small>Ville</small>${esc(c.city || '—')}</div><div><small>Client depuis</small>${c.since ? esc(mLong(c.since)) : '—'}</div>
        ${c.notes ? `<div style="grid-column:1/-1"><small>Notes</small>${esc(c.notes).replace(/\n/g, '<br>')}</div>` : ''}</div></section>
    </div>
    <div class="drawer-f">
      ${waLink(c, '') ? `<a class="btn btn-sm btn-wa" target="_blank" rel="noopener" href="${esc(waLink(c, o.total || clientMonth(c, now).exp > clientMonth(c, now).paid ? reminderText(c) : `Bonjour ${c.name}, `))}">${ic('wa')}${o.total ? 'Relancer' : 'WhatsApp'}</a>` : ''}
      <button class="btn btn-sm" data-a="revenue">${ic('wallet')}Revenu</button>
      <button class="btn btn-sm" data-a="expense">${ic('trendDown')}Dépense</button>
      <button class="btn btn-sm" data-a="invoice">${ic('file')}Facture ${esc(mShort(ui.month))}</button>
      <button class="btn btn-sm" data-a="edit">${ic('edit')}Modifier</button>
      <span style="flex:1"></span>
      <button class="btn btn-sm btn-danger" data-a="del">${ic('trash')}Supprimer</button>
    </div>`;
  ov.onclick = async e => {
    const a = e.target.closest('[data-a]')?.dataset.a, add = e.target.closest('[data-add]')?.dataset.add, ed = e.target.closest('[data-edit]')?.dataset.edit;
    const calm = e.target.closest('[data-m]')?.dataset.m;
    if (a === 'close') closeLayer(ov);
    else if (a === 'invoice') invoice(c, ui.month);
    else if (a === 'revenue') revenueForm(c.id);
    else if (a === 'expense') expenseForm(null, c.id);
    else if (e.target.closest('[data-xedit]')) { const x = db.expenses.find(z => z.id === e.target.closest('[data-xedit]').dataset.xedit); if (x) expenseForm(x); }
    else if (a === 'quote') quoteForm(null, c.id);
    else if (e.target.closest('[data-qopen]')) { const q = db.quotes.find(x => x.id === e.target.closest('[data-qopen]').dataset.qopen); if (q) quoteForm(q); }
    else if (a === 'edit') clientForm(c);
    else if (a === 'del') {
      if (await confirmBox('Supprimer ce client ?', `<b>${esc(c.name)}</b>, ses offres et son historique de paiements seront effacés. Action définitive, sauf si vous avez une sauvegarde.`, 'Supprimer')) {
        c.items.forEach(it => Object.keys(db.pay).forEach(k => { if (k.startsWith(it.id + '|')) delete db.pay[k]; }));
        db.expenses.forEach(x => { if (x.clientId === c.id) x.clientId = null; });
        db.quotes.forEach(q => { if (q.clientId === c.id) { q.prospect = { name: c.name, company: c.company || '', sector: c.sector || 'Autre', phone: c.phone || '', email: c.email || '', city: c.city || '' }; q.clientId = null; } });
        db.clients = db.clients.filter(x => x !== c); log(`Client supprimé : ${c.name}`); save(); closeLayer(ov); render(); toast('Client supprimé', 'ok');
      }
    }
    else if (add) itemForm(c, null, add);
    else if (ed) itemForm(c, c.items.find(i => i.id === ed));
    else if (calm) { ui.month = calm; closeLayer(ov); location.hash = '#/paiements'; if (route() === 'paiements') render(); }
  };
  paintIcons(ov);
}
function calHtml(c, year, sel) {
  let h = '<div class="cal">';
  for (let i = 1; i <= 12; i++) {
    const m = year + '-' + String(i).padStart(2, '0'), x = clientMonth(c, m);
    const cls = x.st === 'none' ? '' : x.st;
    h += `<button type="button" class="${cls} ${m === sel ? 'sel' : ''}" data-m="${m}" title="${esc(mLong(m))}${x.exp ? ' · ' + ar(x.paid) + ' / ' + ar(x.exp) : ''}">${esc(mShort(m)).slice(0, 4)}</button>`;
  }
  return h + '</div>';
}
function refreshDrawer() { const ov = layers.find(l => l.dataset.drawer); if (ov) { const c = client(ov.dataset.drawer); c ? drawDrawer(ov, c) : closeLayer(ov); } }

/* ================= Formulaire client (infos) ================= */
function infoFields(c = {}) {
  return `<div class="grid2">
    <label class="field"><span class="field-label">Nom du client *</span><input name="name" required value="${esc(c.name || '')}" placeholder="Ex. Hôtel Ravinala" autofocus></label>
    <label class="field"><span class="field-label">Contact / entreprise</span><input name="company" value="${esc(c.company || '')}" placeholder="Nom du gérant, raison sociale"></label>
    <label class="field"><span class="field-label">Secteur</span><select name="sector">${SECTORS.map(s => `<option ${s === (c.sector || 'Hôtel') ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label class="field"><span class="field-label">Ville</span><input name="city" value="${esc(c.city ?? 'Nosy Be')}"></label>
    <label class="field"><span class="field-label">Téléphone WhatsApp</span><input name="phone" type="tel" value="${esc(c.phone || '')}" placeholder="032 00 000 00"></label>
    <label class="field"><span class="field-label">E-mail</span><input name="email" type="email" value="${esc(c.email || '')}"></label>
    <label class="field"><span class="field-label">Client depuis</span><input name="since" type="month" value="${esc(c.since || NOW())}"></label>
    <div class="field"><span class="field-label">Statut</span>${seg('status', [['actif', 'Actif'], ['prospect', 'Prospect'], ['termine', 'Terminé']], c.status || 'actif')}</div>
  </div>
  <label class="field"><span class="field-label">Notes</span><textarea name="notes" placeholder="Préférences, accès, prochain rendez-vous…">${esc(c.notes || '')}</textarea></label>`;
}
function readInfo(root) {
  const g = n => (root.querySelector(`[name=${n}]`)?.value || '').trim();
  return { name: g('name'), company: g('company'), sector: g('sector'), city: g('city'), phone: g('phone'), email: g('email'), since: okMonth(g('since')) ? g('since') : NOW(), notes: g('notes'), status: root.querySelector('[data-seg=status] .on')?.dataset.v || 'actif' };
}
function applyStatus(c, status) {
  if (status === 'termine' && c.status !== 'termine') { const last = addM(NOW(), 0); c.items.forEach(it => { if (isRec(it) && !it.end) it.end = last; }); }
  c.status = status;
}
function clientForm(c) {
  const ov = openLayer(`<form class="modal glass" novalidate><div class="modal-h"><h2>Modifier · ${esc(c.name)}</h2><button type="button" class="icon-btn" data-a="x">${ic('x')}</button></div>
    <div class="modal-b">${infoFields(c)}</div><div class="modal-f"><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}Enregistrer</button></div></form>`);
  bindSeg(ov);
  ov.addEventListener('click', e => { if (e.target.closest('[data-a=x]')) closeLayer(ov); });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    const d = readInfo(ov); if (!d.name) { ov.querySelector('[name=name]').focus(); return toast('Le nom est requis', 'ko'); }
    const st = d.status; delete d.status; Object.assign(c, d); applyStatus(c, st);
    log(`Client modifié : ${c.name}`); save(); closeLayer(ov); render(); refreshDrawer(); toast('Client enregistré', 'ok');
  });
}

/* ================= Sélecteurs d'offres ================= */
function defaultPick(kind, o) {
  if (kind === 'software') { const mode = o.sub ? 'abonnement' : 'vente'; return { on: false, mode, price: mode === 'abonnement' ? o.sub : o.sale, start: NOW(), eng: 0, setup: o.setup || 0 }; }
  return { on: false, mode: o.mode, price: o.price, start: NOW(), eng: 0 };
}
function pickBody(kind, o, p) {
  const modes = kind === 'software' ? [['abonnement', 'Abonnement'], ['vente', 'Vente']] : [['mensuel', 'Mensuel'], ['oneshot', 'One-shot']];
  const rec = p.mode === 'abonnement' || p.mode === 'mensuel';
  return `<div class="pick-in">
    <div class="field"><span class="field-label">Formule</span>${seg('mode', modes, p.mode)}</div>
    <label class="field money"><span class="field-label">${rec ? 'Tarif mensuel' : 'Prix'}</span><input data-k="price" type="number" min="0" step="${moneyStep()}" inputmode="decimal" value="${dispVal(p.price)}" placeholder="À définir"></label>
    <label class="field"><span class="field-label">${rec ? 'Début' : 'Mois de facturation'}</span><input data-k="start" type="month" value="${p.start}"></label>
    ${rec ? `<label class="field"><span class="field-label">Engagement</span><select data-k="eng">${[[0, 'Sans'], [3, '3 mois'], [6, '6 mois'], [12, '12 mois'], [24, '24 mois']].map(([v, l]) => `<option value="${v}" ${+p.eng === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
    ${kind === 'software' && rec ? `<label class="field money"><span class="field-label">Mise en service</span><input data-k="setup" type="number" min="0" step="${moneyStep()}" inputmode="decimal" value="${dispVal(p.setup)}" placeholder="0"></label>` : ''}
  </div>`;
}
function pickHtml(kind, o, p) {
  const col = kind === 'software' ? o.color : CAT_COLOR[o.cat];
  const ref = kind === 'software' ? (o.sub ? `${ar(o.sub)}/mois` : '') + (o.sub && o.sale ? ' · ' : '') + (o.sale ? `vente ${ar(o.sale)}` : '') : `${ar(o.price)}${o.mode === 'mensuel' ? '/mois' : ''}`;
  return `<div class="pick ${p.on ? 'on' : ''}" data-pid="${o.id}">
    <div class="pick-h" role="checkbox" aria-checked="${p.on}" tabindex="0"><span class="check" style="pointer-events:none"><input type="checkbox" ${p.on ? 'checked' : ''} tabindex="-1"><span class="check-box"></span></span>
      <span class="dot" style="color:${col};background:${col}"></span>
      <div class="row-main"><b>${esc(o.name)}</b><small class="muted">${esc(o.desc || '')}${ref ? ' · ' + ref : ''}</small></div></div>
    <div class="pick-b"><div>${pickBody(kind, o, p)}</div></div></div>`;
}
function bindPicks(root, kind, list, state, onChange) {
  root.addEventListener('click', e => {
    const h = e.target.closest('.pick-h'); if (!h) return;
    const el = h.closest('.pick'), p = state[el.dataset.pid];
    if (!p) return;
    p.on = !p.on; el.classList.toggle('on', p.on); h.setAttribute('aria-checked', p.on); h.querySelector('input').checked = p.on;
    if (p.on) requestAnimationFrame(() => layoutSegs(el));
    onChange();
  });
  root.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.classList.contains('pick-h')) { e.preventDefault(); e.target.click(); } });
  bindSeg(root, (k, val, s) => {
    const el = s.closest('.pick'); if (!el || !state[el.dataset.pid]) return;
    const o = list.find(x => x.id === el.dataset.pid), p = state[o.id];
    p.mode = val;
    if (kind === 'software') p.price = (val === 'abonnement' ? o.sub : o.sale) || p.price;
    el.querySelector('.pick-b > div').innerHTML = pickBody(kind, o, p);
    layoutSegs(el); onChange();
  });
  root.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    const el = e.target.closest('.pick'), p = el && state[el.dataset.pid];
    if (!p) return;
    p[k] = k === 'start' ? e.target.value : (k === 'price' || k === 'setup') ? fromDisp(e.target.value) : +e.target.value || 0;
    onChange();
  });
}
function picksToItems(kind, list, state) {
  const out = [];
  for (const o of list) {
    const p = state[o.id]; if (!p.on) continue;
    const start = okMonth(p.start) ? p.start : NOW();
    const rec = p.mode === 'abonnement' || p.mode === 'mensuel';
    out.push({ id: uid(), kind, ref: o.id, name: o.name, cat: kind === 'service' ? o.cat : undefined, mode: p.mode, price: +p.price || 0, start, end: null, eng: rec ? +p.eng || 0 : 0 });
    if (kind === 'software' && rec && +p.setup > 0) out.push({ id: uid(), kind, ref: o.id, name: 'Mise en service · ' + o.name, mode: 'vente', price: +p.setup, start, end: null, eng: 0, setup: true });
  }
  return out;
}

/* ================= Assistant « Nouveau client » ================= */
function wizard() {
  const S = { step: 0, info: {}, soft: {}, serv: {} };
  db.catalog.software.forEach(o => S.soft[o.id] = defaultPick('software', o));
  db.catalog.services.forEach(o => S.serv[o.id] = defaultPick('service', o));
  const names = ['Client', 'Logiciels', 'Prestations', 'Résumé'];
  const ov = openLayer(`<form class="modal glass" novalidate role="dialog" aria-modal="true">
    <div class="modal-h"><span class="kpi-ic">${ic('plus')}</span><h2>Nouveau client</h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="steps">${names.map(() => '<span></span>').join('')}</div><div class="step-names">${names.map(n => `<span>${n}</span>`).join('')}</div>
    <div class="modal-b" id="wb"></div>
    <div class="modal-f"><span class="grow" id="wt"></span><button type="button" class="btn btn-ghost" data-a="back">Retour</button><button class="btn btn-gold" id="wn"></button></div></form>`);
  const body = $('#wb', ov);
  const items = () => [...picksToItems('software', db.catalog.software, S.soft), ...picksToItems('service', db.catalog.services, S.serv)];
  const totals = () => { const it = items(); return { rec: sum(it.filter(isRec), i => i.price), one: sum(it.filter(i => !isRec(i)), i => i.price), n: it.length }; };
  const foot = () => { const t = totals(); $('#wt', ov).innerHTML = t.n ? `<b class="gold num">${ar(t.rec)}</b> / mois · <span class="num">${ar(t.one)}</span> ponctuel` : 'Aucune offre sélectionnée'; };
  const step = () => {
    $$('.steps span', ov).forEach((s, i) => s.classList.toggle('on', i <= S.step));
    $$('.step-names span', ov).forEach((s, i) => s.classList.toggle('on', i === S.step));
    $('[data-a=back]', ov).style.visibility = S.step ? 'visible' : 'hidden';
    $('#wn', ov).innerHTML = S.step === 3 ? `${ic('check')}Créer le client` : `Suivant ${ic('right')}`;
    if (S.step === 0) body.innerHTML = `<div class="step">${infoFields(S.info.name ? S.info : {})}</div>`;
    if (S.step === 1) body.innerHTML = `<div class="step"><p class="muted" style="margin:0">Cochez les logiciels du client, puis choisissez abonnement ou vente et fixez le prix.</p>${db.catalog.software.map(o => pickHtml('software', o, S.soft[o.id])).join('')}</div>`;
    if (S.step === 2) body.innerHTML = `<div class="step"><p class="muted" style="margin:0">Prestations : community management, marketing, sites… en mensuel ou en one-shot, au tarif de votre choix.</p>${CATS.map(cat => { const l = db.catalog.services.filter(o => o.cat === cat); return l.length ? `<div class="section-t" style="margin:8px 0 0"><h2 style="font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">${esc(cat)}</h2></div>${l.map(o => pickHtml('service', o, S.serv[o.id])).join('')}` : ''; }).join('')}</div>`;
    if (S.step === 3) {
      const it = items(), t = totals();
      body.innerHTML = `<div class="step"><div class="drawer-hero-top">${avatar(S.info)}<div class="row-main"><b style="font-size:17px">${esc(S.info.name)}</b><small class="muted">${esc([S.info.company, S.info.sector, S.info.city].filter(Boolean).join(' · '))}</small></div><span class="pill ${STATUS[S.info.status][1]}">${STATUS[S.info.status][0]}</span></div>
        <div class="summary">${it.length ? it.map(i => `<div class="summary-row"><span><span class="dot" style="display:inline-block;margin-right:8px;color:${itemColor(i)};background:${itemColor(i)}"></span>${esc(i.name)} <small class="muted">· ${MODE_LABEL[i.mode]}${i.eng ? ` · ${i.eng} mois` : ''}</small></span><b class="num">${ar(i.price)}${isRec(i) ? '<small class="muted"> /mois</small>' : ''}</b></div>`).join('') : '<div class="muted">Aucune offre : vous pourrez en ajouter depuis la fiche client.</div>'}</div>
        <div class="summary-tot"><div><small>Récurrent mensuel</small><b class="num gold">${ar(t.rec)}</b></div><div><small>Ponctuel (one-shot)</small><b class="num">${ar(t.one)}</b></div></div></div>`;
    }
    paintIcons(ov); requestAnimationFrame(() => layoutSegs(body)); foot();
    const f = body.querySelector('input'); if (S.step === 0 && f) f.focus();
  };
  bindSeg(body, (k, val) => { if (k === 'status') S.info.status = val; });
  bindPicks(body, 'software', db.catalog.software, S.soft, foot);
  bindPicks(body, 'service', db.catalog.services, S.serv, foot);
  ov.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'x') closeLayer(ov);
    if (a === 'back' && S.step) { if (S.step === 0) S.info = readInfo(body); S.step--; step(); }
  });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    if (S.step === 0) { S.info = readInfo(body); if (!S.info.name) { body.querySelector('[name=name]').focus(); return toast('Le nom du client est requis', 'ko'); } }
    if (S.step < 3) { S.step++; step(); return; }
    const c = { id: uid(), ...S.info, created: Date.now(), items: items() };
    db.clients.push(c); log(`Nouveau client : ${c.name}`); save();
    closeLayer(ov); toast(`${c.name} ajouté`, 'ok');
    if (route() !== 'clients' && route() !== 'dashboard') location.hash = '#/clients'; else render();
    setTimeout(() => openClient(c.id), 260);
  });
  step();
}

/* ================= Ajout / modification d'une offre ================= */
function itemForm(c, it, kindArg) {
  const kind = it ? it.kind : kindArg, list = kind === 'software' ? db.catalog.software : db.catalog.services;
  const isNew = !it;
  let o = it ? (kind === 'software' ? softById(it.ref) : servById(it.ref)) : list[0];
  const p = it ? { mode: it.mode, price: it.price, start: it.start, eng: it.eng || 0, setup: 0, end: it.end || '' } : { ...defaultPick(kind, o), end: '' };
  const ov = openLayer(`<form class="modal glass" novalidate><div class="modal-h"><span class="kpi-ic">${ic(kind === 'software' ? 'cpu' : 'mega')}</span><h2>${isNew ? 'Ajouter' : 'Modifier'} ${kind === 'software' ? 'un logiciel' : 'une prestation'}</h2><button type="button" class="icon-btn" data-a="x">${ic('x')}</button></div>
    <div class="modal-b">
      <div class="grid2"><label class="field"><span class="field-label">${kind === 'software' ? 'Logiciel' : 'Prestation'}</span><select id="iref">${(kind === 'software' ? list.map(x => `<option value="${x.id}">${esc(x.name)}</option>`) : CATS.map(cat => `<optgroup label="${esc(cat)}">${list.filter(x => x.cat === cat).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</optgroup>`)).join('')}${it && !o ? `<option value="${esc(it.ref)}" selected>${esc(it.name)}</option>` : ''}</select></label>
      <label class="field"><span class="field-label">Libellé (facultatif)</span><input id="iname" value="${esc(it ? it.name : '')}" placeholder="${esc(o?.name || '')}"></label></div>
      <div class="pick on" style="background:none;border:0;box-shadow:none"><div id="ibody">${pickBody(kind, o || {}, p)}</div></div>
      ${isNew ? '' : `<label class="field" style="max-width:260px"><span class="field-label">Arrêté à partir de (dernier mois facturé)</span><input id="iend" type="month" value="${esc(p.end)}"></label>`}
    </div>
    <div class="modal-f">${isNew ? '' : `<button type="button" class="btn btn-danger btn-sm" data-a="del">${ic('trash')}Supprimer</button>`}<span class="grow"></span><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}${isNew ? 'Ajouter' : 'Enregistrer'}</button></div></form>`);
  if (it) $('#iref', ov).value = it.ref;
  const ib = $('#ibody', ov);
  const redraw = () => { ib.innerHTML = pickBody(kind, o || {}, p); layoutSegs(ib); };
  $('#iref', ov).addEventListener('change', e => {
    o = list.find(x => x.id === e.target.value) || o;
    const d = defaultPick(kind, o); Object.assign(p, { mode: d.mode, price: d.price, setup: d.setup || 0 });
    $('#iname', ov).placeholder = o.name; redraw();
  });
  bindSeg(ib, (k, val) => { p.mode = val; if (kind === 'software' && o) p.price = (val === 'abonnement' ? o.sub : o.sale) || p.price; redraw(); });
  ib.addEventListener('input', e => { const k = e.target.dataset.k; if (k) p[k] = k === 'start' ? e.target.value : (k === 'price' || k === 'setup') ? fromDisp(e.target.value) : +e.target.value || 0; });
  ov.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'x') closeLayer(ov);
    if (a === 'del' && await confirmBox('Supprimer cette offre ?', `<b>${esc(it.name)}</b> et ses paiements pointés seront retirés de ${esc(c.name)}. Pour garder l’historique, indiquez plutôt un mois d’arrêt.`, 'Supprimer')) {
      c.items = c.items.filter(x => x !== it); Object.keys(db.pay).forEach(k => { if (k.startsWith(it.id + '|')) delete db.pay[k]; });
      save(); closeLayer(ov); refreshDrawer(); render(); toast('Offre supprimée', 'ok');
    }
  });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    const ref = $('#iref', ov).value, src = list.find(x => x.id === ref);
    const name = $('#iname', ov).value.trim() || src?.name || it?.name || 'Offre';
    const rec = p.mode === 'abonnement' || p.mode === 'mensuel';
    const end = $('#iend', ov)?.value;
    const data = { ref, name, mode: p.mode, price: +p.price || 0, start: okMonth(p.start) ? p.start : NOW(), eng: rec ? +p.eng || 0 : 0, end: rec && okMonth(end) ? end : null };
    if (kind === 'service') data.cat = src?.cat || it?.cat || 'Community management';
    if (it) Object.assign(it, data);
    else {
      c.items.push({ id: uid(), kind, ...data });
      if (kind === 'software' && rec && +p.setup > 0) c.items.push({ id: uid(), kind, ref, name: 'Mise en service · ' + name, mode: 'vente', price: +p.setup, start: data.start, end: null, eng: 0, setup: true });
    }
    log(`${isNew ? 'Ajout' : 'Modification'} : ${name} · ${c.name}`); save(); closeLayer(ov); refreshDrawer(); render(); toast(isNew ? 'Offre ajoutée' : 'Offre mise à jour', 'ok');
  });
}

/* ================= « + Revenu » : commission, formation, déplacement, intervention ================= */
function revenueForm(presetClient) {
  if (!db.clients.length) {
    toast('Ajoutez d’abord un client', 'ko');
    return wizard();
  }
  const now = NOW(), prev = addM(now, -1);
  const S = { clientId: presetClient && client(presetClient) ? presetClient : '', type: 'commission', month: now, paid: true, nameTouched: false, base: 0, rate: 0 };
  const list = db.clients.slice().sort((a, b) => (a.status === 'prospect') - (b.status === 'prospect') || a.name.localeCompare(b.name));
  const ov = openLayer(`<form class="modal glass" novalidate role="dialog" aria-modal="true">
    <div class="modal-h"><span class="kpi-ic">${ic('wallet')}</span><h2>Ajouter un revenu</h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="modal-b">
      <label class="field"><span class="field-label">Client *</span><select id="rvClient"><option value="">Choisir un client…</option>${list.map(c => `<option value="${c.id}" ${c.id === S.clientId ? 'selected' : ''}>${esc(c.name)}${c.status === 'prospect' ? ' (prospect)' : ''}</option>`).join('')}</select></label>
      <div class="field"><span class="field-label">Type</span>${seg('rvType', EXTRA.map(t => [t.id, t.label]), S.type)}</div>
      <div class="field"><span class="field-label">Mois</span>${seg('rvMonth', [[now, mLong(now)], [prev, mLong(prev)], ['other', 'Autre mois']], S.month)}</div>
      <label class="field" id="rvOtherWrap" hidden style="max-width:240px"><span class="field-label">Autre mois</span><input type="month" id="rvOther" value="${addM(now, -2)}"></label>
      <div class="rv-calc" id="rvCalc">
        <label class="field money"><span class="field-label">Montant généré pour le client</span><input type="number" id="rvBase" min="0" step="${moneyStep()}" inputmode="decimal" placeholder="Ex. réservations apportées"></label>
        <label class="field"><span class="field-label">Taux de commission (%)</span><input type="number" id="rvRate" min="0" max="100" step="0.5" inputmode="decimal" placeholder="Ex. 10"></label>
      </div>
      <div class="grid2">
        <label class="field"><span class="field-label">Libellé</span><input id="rvName" value="${esc(EXTRA[0].name)}"></label>
        <label class="field money"><span class="field-label">Montant gagné *</span><input type="number" id="rvAmount" min="0" step="${moneyStep()}" inputmode="decimal" placeholder="0"></label>
      </div>
      <label class="field"><span class="field-label">Note (facultatif)</span><input id="rvNote" placeholder="Ex. 8 réservations directes via le site"></label>
      <div class="field"><span class="field-label">Statut</span>${seg('rvPaid', [['1', 'Déjà payé'], ['0', 'À encaisser']], '1')}</div>
    </div>
    <div class="modal-f"><span class="grow" id="rvSum"></span><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}Ajouter</button></div></form>`);
  const $o = s => $(s, ov);
  ['rvType', 'rvMonth'].forEach(k => $o(`[data-seg=${k}]`).classList.add('seg-chips'));
  const monthOf = () => S.month === 'other' ? (okMonth($o('#rvOther').value) ? $o('#rvOther').value : prev) : S.month;
  const summary = () => {
    const c = client($o('#rvClient').value), amt = fromDisp($o('#rvAmount').value);
    $o('#rvSum').innerHTML = c && amt ? `<b class="gold num">${ar(amt)}</b> · ${esc(c.name)} · ${esc(mLong(monthOf()))}` : '';
  };
  const calc = () => {
    if (S.type !== 'commission') return;
    const base = +$o('#rvBase').value || 0, rate = +$o('#rvRate').value || 0;
    if (base && rate) $o('#rvAmount').value = Math.round(base * rate) / 100;
    summary();
  };
  bindSeg(ov, (k, val) => {
    if (k === 'rvType') {
      S.type = val;
      const t = EXTRA.find(x => x.id === val);
      if (!S.nameTouched) $o('#rvName').value = t.name;
      $o('#rvCalc').hidden = val !== 'commission';
      $o('#rvNote').placeholder = val === 'commission' ? 'Ex. 8 réservations directes via le site' : val === 'deplacement' ? 'Ex. Hell-Ville → Ambatoloaka, aller-retour' : 'Détail, nombre d’heures…';
    }
    if (k === 'rvMonth') { S.month = val; $o('#rvOtherWrap').hidden = val !== 'other'; }
    if (k === 'rvPaid') S.paid = val === '1';
    summary();
  });
  $o('#rvName').addEventListener('input', () => { S.nameTouched = true; });
  ['#rvBase', '#rvRate'].forEach(s => $o(s).addEventListener('input', calc));
  ['#rvAmount', '#rvOther', '#rvClient'].forEach(s => { $o(s).addEventListener('input', summary); $o(s).addEventListener('change', summary); });
  ov.addEventListener('click', e => { if (e.target.closest('[data-a=x]')) closeLayer(ov); });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    const c = client($o('#rvClient').value);
    if (!c) { $o('#rvClient').focus(); return toast('Choisissez un client', 'ko'); }
    const amt = fromDisp($o('#rvAmount').value);
    if (!(amt > 0)) { $o('#rvAmount').focus(); return toast('Indiquez le montant gagné', 'ko'); }
    const t = EXTRA.find(x => x.id === S.type), m = monthOf();
    const note = $o('#rvNote').value.trim();
    const base = fromDisp($o('#rvBase').value), rate = +$o('#rvRate').value || 0;
    const it = { id: uid(), kind: 'service', ref: 'extra-' + t.id, name: $o('#rvName').value.trim() || t.name, cat: t.cat, mode: 'oneshot', price: amt, start: m, end: null, eng: 0, extra: t.id,
      note: note || (t.id === 'commission' && base && rate ? `${rate} % de ${ar(base)}` : '') };
    c.items.push(it);
    if (S.paid) setPaid(it, m, true);
    if (c.status === 'prospect') c.status = 'actif';
    log(`Revenu ${t.label.toLowerCase()} : ${ar(amt)} · ${c.name} · ${mLong(m)}`); save();
    closeLayer(ov);
    toast(`${ar(amt)} ajouté à ${c.name} (${mLong(m)}${S.paid ? ', payé' : ', à encaisser'})`, 'ok');
    render(); refreshDrawer();
  });
  requestAnimationFrame(() => (S.clientId ? $o('#rvAmount') : $o('#rvClient')).focus());
}

/* ================= Vue : Paiements (calendrier mensuel) ================= */
function vPaiements(v) {
  if (!db.clients.length) { vDashboard(v); return; }
  v.innerHTML = `
    <div class="pay-head glass" id="payHead"></div>
    <div class="months" id="payMonths"></div>
    <div class="toolbar">
      <label class="search-in">${ic('search')}<input class="input" id="pq" placeholder="Filtrer les clients…" value="${esc(ui.payQ)}"></label>
      ${seg('pf', [['all', 'Tous'], ['unpaid', 'À encaisser'], ['paid', 'Payés']], ui.payFilter)}
      <span class="grow"></span>
      <button class="btn btn-sm" id="csvBtn">${ic('download')}Export CSV</button>
    </div>
    <div class="plist stagger" id="plist"></div>`;
  drawPayHead(v); drawMonths(v); drawPList(v);
  v.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { ui.month = nav.dataset.nav === 'today' ? NOW() : addM(ui.month, +nav.dataset.nav); return render(); }
    const mb = e.target.closest('[data-m]');
    if (mb) { ui.month = mb.dataset.m; return render(); }
    const sw = e.target.closest('.sw');
    if (sw) return togglePay(sw, v);
    const all = e.target.closest('[data-allpaid]');
    if (all) { const c = client(all.dataset.allpaid); const d = duesFor(c, ui.month); const before = d.map(it => isPaid(it, ui.month)); d.forEach(it => setPaid(it, ui.month, true)); log(`${c.name} : ${mLong(ui.month)} soldé`); save(); drawPList(v, true); drawPayHead(v); drawMonths(v); refreshChrome(); toast(`${c.name} : mois soldé`, 'ok', () => { d.forEach((it, i) => setPaid(it, ui.month, before[i])); save(); drawPList(v, true); drawPayHead(v); drawMonths(v); refreshChrome(); }); return; }
    const inv = e.target.closest('[data-inv]');
    if (inv) return invoice(client(inv.dataset.inv), ui.month);
    const op = e.target.closest('[data-open]');
    if (op) return openClient(op.dataset.open);
  });
  $('#pq', v).addEventListener('input', e => { ui.payQ = e.target.value; drawPList(v, true); });
  bindSeg(v, (k, val) => { ui.payFilter = val; drawPList(v); });
  $('#csvBtn', v).onclick = exportCsv;
}
function drawPayHead(v) {
  const s = monthStats(ui.month), pct = s.exp ? s.paid / s.exp * 100 : 0;
  $('#payHead', v).innerHTML = `
    <div class="month-nav"><button class="icon-btn" data-nav="-1" aria-label="Mois précédent">${ic('left')}</button><h2>${esc(mLong(ui.month))}</h2><button class="icon-btn" data-nav="1" aria-label="Mois suivant">${ic('right')}</button>
      ${ui.month !== NOW() ? `<button class="btn btn-sm btn-ghost" data-nav="today">Aujourd'hui</button>` : ''}</div>
    <div class="pay-stats">
      <div class="pay-stat"><small>Attendu</small><b class="num">${ar(s.exp)}</b></div>
      <div class="pay-stat"><small>Encaissé</small><b class="num" style="color:var(--ok)">${ar(s.paid)}</b></div>
      <div class="pay-stat"><small>Reste</small><b class="num" style="color:${s.rest ? 'var(--ko)' : 'var(--muted)'}">${ar(s.rest)}</b></div>
      <div class="pay-stat"><small>Mensualités</small><b class="num">${s.np} / ${s.n}</b></div>
    </div>
    <div class="progress"><i style="width:0" data-w="${pct}"></i></div>`;
  requestAnimationFrame(() => { const i = $('#payHead .progress i', v); if (i) i.style.width = i.dataset.w + '%'; });
}
function drawMonths(v) {
  const y = ui.month.slice(0, 4), now = NOW();
  let h = '';
  for (let i = 1; i <= 12; i++) {
    const m = y + '-' + String(i).padStart(2, '0'), s = monthStats(m), p = s.exp ? s.paid / s.exp * 100 : 0;
    h += `<button type="button" data-m="${m}" class="${m === ui.month ? 'on' : ''} ${m === now ? 'now' : ''}"><span>${esc(mShort(m))}</span><span class="mbar ${m < now && p < 100 && s.exp ? 'late' : ''}"><i style="width:${s.exp ? Math.max(6, p) : 0}%"></i></span></button>`;
  }
  $('#payMonths', v).innerHTML = h;
}
function pcardTop(c) {
  const x = clientMonth(c, ui.month), o = overdue(c);
  const pill = x.st === 'paid' ? '<span class="pill ok">Payé</span>' : x.st === 'late' ? '<span class="pill ko">Impayé</span>' : x.st === 'part' ? '<span class="pill warn">Partiel</span>' : ui.month === NOW() ? '<span class="pill warn">À encaisser</span>' : '<span class="pill mute">À venir</span>';
  const wa = waLink(c, '');
  return `<div class="pcard-h">${avatar(c)}<div class="row-main"><b data-open="${c.id}">${esc(c.name)}</b><small class="muted">${esc(c.sector || '')}${o.total ? ` · <span style="color:var(--ko)">${ar(o.total)} de retard</span>` : ''}</small></div>
    ${pill}<div class="pcard-sum"><b class="num">${ar(x.paid)} <span class="muted" style="font-weight:400">/ ${ar(x.exp)}</span></b><small>${x.d.length} prestation${x.d.length > 1 ? 's' : ''}</small></div>
    <div class="pcard-acts">${x.paid < x.exp ? `<button class="btn btn-sm" data-allpaid="${c.id}">${ic('check')}Tout payé</button>` : ''}
      ${wa && (x.paid < x.exp || o.total) ? `<a class="icon-btn sm btn-wa" href="${esc(waLink(c, reminderText(c)))}" target="_blank" rel="noopener" aria-label="Relancer sur WhatsApp">${ic('wa')}</a>` : ''}
      <button class="icon-btn sm" data-inv="${c.id}" aria-label="Facture">${ic('file')}</button></div></div>
    ${calHtml(c, ui.month.slice(0, 4), ui.month)}`;
}
function pitemHtml(it, m) {
  const paid = isPaid(it, m), info = db.pay[pk(it, m)];
  return `<li class="pitem ${paid ? 'paid' : 'unpaid'}" data-it="${it.id}"><span class="dot" style="color:${itemColor(it)};background:${itemColor(it)}"></span>
    <div class="row-main"><b>${esc(it.name)}</b><small class="muted">${itemSub(it)}${paid && info?.d ? ` · payé le ${new Date(info.d).toLocaleDateString('fr-FR')}` : ''}</small></div>
    <span class="pitem-price num">${ar(it.price)}</span>
    <button type="button" class="sw" role="switch" aria-checked="${paid}" aria-label="${esc(it.name)} : ${paid ? 'payé' : 'non payé'}"></button></li>`;
}
function drawPList(v, quiet) {
  const q = ui.payQ.toLowerCase(), m = ui.month;
  const list = db.clients.filter(c => duesFor(c, m).length).filter(c => {
    const x = clientMonth(c, m);
    if (ui.payFilter === 'paid' && x.st !== 'paid') return false;
    if (ui.payFilter === 'unpaid' && x.st === 'paid') return false;
    return !q || (c.name + ' ' + (c.company || '')).toLowerCase().includes(q);
  }).sort((a, b) => { const r = s => ({ late: 0, part: 1, due: 2, paid: 3 })[clientMonth(s, m).st] ?? 4; return r(a) - r(b) || a.name.localeCompare(b.name); });
  const el = $('#plist', v);
  el.classList.toggle('stagger', !quiet);
  el.innerHTML = list.length ? list.map(c => `<article class="pcard glass ${clientMonth(c, m).st === 'paid' ? 'all-paid' : ''}" data-cid="${c.id}">
      <div class="pcard-top">${pcardTop(c)}</div><ul class="pitems">${duesFor(c, m).map(it => pitemHtml(it, m)).join('')}</ul></article>`).join('')
    : `<div class="mini-empty">${ui.payFilter === 'all' && !q ? `Aucune mensualité en ${esc(mLong(m))}.` : 'Aucun client ne correspond au filtre.'}</div>`;
}
function togglePay(sw, v) {
  const li = sw.closest('.pitem'), card = sw.closest('.pcard'), c = client(card.dataset.cid), it = c.items.find(i => i.id === li.dataset.it), m = ui.month;
  const val = !isPaid(it, m);
  setPaid(it, m, val);
  save();
  sw.setAttribute('aria-checked', val); sw.classList.remove('pop'); void sw.offsetWidth; sw.classList.add('pop');
  li.classList.toggle('paid', val); li.classList.toggle('unpaid', !val);
  li.querySelector('small').innerHTML = itemSub(it) + (val ? ` · payé le ${new Date().toLocaleDateString('fr-FR')}` : '');
  if (val) burst(sw);
  const refresh = () => {
    const x = clientMonth(c, m);
    $('.pcard-top', card).innerHTML = pcardTop(c);
    card.classList.toggle('all-paid', x.st === 'paid');
    drawPayHead(v); drawMonths(v); refreshChrome();
  };
  refresh();
  if (val && clientMonth(c, m).st === 'paid') toast(`${c.name} : ${mLong(m)} soldé`, 'ok');
}
function burst(el) {
  if (reduced) return;
  const b = el.getBoundingClientRect(), cx = b.left + b.width - 16, cy = b.top + b.height / 2;
  for (let i = 0; i < 12; i++) {
    const d = document.createElement('i'), a = Math.PI * 2 * i / 12, r = 26 + Math.random() * 18;
    d.className = 'burst'; d.style.left = cx + 'px'; d.style.top = cy + 'px';
    d.style.setProperty('--dx', Math.cos(a) * r + 'px'); d.style.setProperty('--dy', Math.sin(a) * r + 'px');
    if (i % 3 === 0) d.style.background = '#f2b632';
    document.body.appendChild(d); setTimeout(() => d.remove(), 750);
  }
}

/* ================= Devis ================= */
const isoLocal = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => isoLocal(new Date());
const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoLocal(new Date(y, m - 1, d + n)); };
const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const dateFr = iso => { if (!okDate(iso)) return '—'; const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };
const QLABEL = { ...QSTATUS, expire: ['Expiré', 'warn'] };
const qExpiry = q => addDays(okDate(q.date) ? q.date : today(), +q.valid || 30);
const qState = q => (q.status === 'brouillon' || q.status === 'envoye') && qExpiry(q) < today() ? 'expire' : q.status;
const qOpen = q => ['brouillon', 'envoye'].includes(qState(q));
const lineRec = l => l.mode === 'abonnement' || l.mode === 'mensuel';
const lineQty = l => Math.max(1, Math.round(+l.qty || 1));
const lineTotal = l => (+l.price || 0) * lineQty(l);
function qTotals(q) {
  const disc = Math.min(100, Math.max(0, +q.discount || 0)), f = 1 - disc / 100;
  const one = sum(q.lines.filter(l => !lineRec(l)), lineTotal), rec = sum(q.lines.filter(lineRec), lineTotal);
  return { one, rec, disc, oneNet: Math.round(one * f), recNet: Math.round(rec * f) };
}
const qWho = q => (q.clientId && client(q.clientId)) || q.prospect || { name: 'Prospect' };
function nextQuoteNum() {
  const y = today().slice(0, 4);
  const n = db.quotes.filter(q => (q.num || '').startsWith('DV-' + y + '-')).map(q => +q.num.split('-')[2] || 0);
  return `DV-${y}-${String(Math.max(0, ...n) + 1).padStart(3, '0')}`;
}
const QUOTE_NOTES = 'Acompte de 50 % à la commande, solde à la livraison. Abonnements payables en début de mois, sans engagement sauf mention contraire. Prix hors budget publicitaire.';
const qTotalsTxt = t => [t.oneNet ? `${ar(t.oneNet)} ponctuel` : '', t.recNet ? `${ar(t.recNet)} / mois` : ''].filter(Boolean).join(' + ') || ar(0);

function vDevis(v) {
  const all = db.quotes, y = today().slice(0, 4);
  const open = all.filter(qOpen), won = all.filter(q => q.status === 'accepte'), lost = all.filter(q => ['refuse', 'expire'].includes(qState(q)));
  const wonY = won.filter(q => (q.date || '').startsWith(y));
  const conv = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : 0;
  v.innerHTML = `
    <div class="kpis stagger">
      ${kpi('file', 'Devis en cours', open.length, 'n', open.length ? `${open.filter(q => q.status === 'envoye').length} envoyé(s) · ${open.filter(q => q.status === 'brouillon').length} brouillon(s)` : 'Aucun devis en attente', '', '#6fa4ff', 'rgba(31,95,191,.3)')}
      ${kpi('wallet', 'Montant en attente', sum(open, q => qTotals(q).oneNet), 'ar', `+ ${ar(sum(open, q => qTotals(q).recNet))} / mois de récurrent`)}
      ${kpi('target', 'Taux de signature', conv, 'pct', `${won.length} accepté(s) · ${lost.length} refusé(s) ou expiré(s)`, '', '#2fd47e', 'rgba(47,212,126,.25)')}
      ${kpi('check', `Signé en ${y}`, sum(wonY, q => qTotals(q).oneNet), 'ar', `+ ${ar(sum(wonY, q => qTotals(q).recNet))} / mois`, '', '#2fd47e', 'rgba(47,212,126,.25)')}
    </div>
    <div class="toolbar">
      <label class="search-in">${ic('search')}<input class="input" id="qq" placeholder="Rechercher un devis, un client…" value="${esc(ui.quoteQ || '')}"></label>
      ${seg('qf', [['all', 'Tous'], ['open', 'En cours'], ['accepte', 'Acceptés'], ['refuse', 'Refusés'], ['expire', 'Expirés']], ui.quoteFilter || 'all')}
      <span class="grow"></span><button class="btn btn-gold" id="qNew">${ic('plus')}Nouveau devis</button>
    </div>
    <div class="qlist stagger" id="qlist"></div>`;
  const draw = () => {
    const q = (ui.quoteQ || '').toLowerCase(), f = ui.quoteFilter || 'all';
    const list = all.filter(x => {
      const st = qState(x);
      if (f === 'open' && !qOpen(x)) return false;
      if (['accepte', 'refuse', 'expire'].includes(f) && st !== f) return false;
      const who = qWho(x);
      return !q || [x.num, who.name, who.company, ...x.lines.map(l => l.name)].join(' ').toLowerCase().includes(q);
    }).sort((a, b) => (b.created || 0) - (a.created || 0));
    $('#qlist', v).innerHTML = list.length ? list.map(quoteCard).join('')
      : all.length ? '<div class="mini-empty">Aucun devis ne correspond.</div>'
        : `<div class="empty glass"><div class="empty-ic">${ic('file')}</div><h2>Aucun devis pour l’instant</h2><p>Composez un devis à partir de votre catalogue, envoyez-le en PDF ou sur WhatsApp, puis transformez-le en client en un clic quand il est signé.</p><div class="acts"><button class="btn btn-gold" data-qa="new">${ic('plus')}Créer un devis</button></div></div>`;
    paintIcons($('#qlist', v));
  };
  draw();
  $('#qq', v).addEventListener('input', e => { ui.quoteQ = e.target.value; draw(); });
  bindSeg(v, (k, val) => { if (k === 'qf') { ui.quoteFilter = val; draw(); } });
  $('#qNew', v).onclick = () => quoteForm();
  v.addEventListener('click', e => {
    const a = e.target.closest('[data-qa]'); if (!a) return;
    e.preventDefault();
    const q = db.quotes.find(x => x.id === a.closest('[data-qid]')?.dataset.qid);
    quoteAction(a.dataset.qa, q);
  });
}
function quoteCard(q) {
  const who = qWho(q), st = qState(q), [sl, sc] = QLABEL[st], t = qTotals(q);
  const isClient = !!(q.clientId && client(q.clientId));
  return `<article class="qcard glass" data-qid="${q.id}">
    <div class="qcard-main" data-qa="edit">${avatar(who)}
      <div class="row-main"><b>${esc(who.name || 'Prospect')} <span class="qnum">${esc(q.num)}</span></b>
        <small class="muted">${isClient ? 'Client' : 'Prospect'} · ${esc(dateFr(q.date))} · ${st === 'accepte' ? 'accepté' : st === 'expire' ? 'expiré le ' + esc(dateFr(qExpiry(q))) : 'valable jusqu’au ' + esc(dateFr(qExpiry(q)))} · ${q.lines.length} ligne${q.lines.length > 1 ? 's' : ''}</small></div>
      <span class="pill ${sc}">${sl}</span>
      <div class="qcard-tot"><b class="num">${ar(t.oneNet)}</b><small>${t.recNet ? '+ ' + ar(t.recNet) + ' / mois' : 'ponctuel'}${t.disc ? ` · remise ${t.disc} %` : ''}</small></div>
    </div>
    <div class="qcard-acts">
      <button class="btn btn-sm" data-qa="pdf">${ic('file')}PDF</button>
      ${(who.phone) ? `<button class="btn btn-sm btn-wa" data-qa="wa">${ic('wa')}WhatsApp</button>` : ''}
      ${q.convertedAt ? `<button class="btn btn-sm" data-qa="client">${ic('users')}Voir le client</button>` : st !== 'refuse' ? `<button class="btn btn-sm btn-gold" data-qa="convert">${ic('check')}Accepté → client</button>` : ''}
      <span class="grow"></span>
      <button class="icon-btn sm" data-qa="edit" aria-label="Modifier">${ic('edit')}</button>
      <button class="icon-btn sm" data-qa="dup" aria-label="Dupliquer">${ic('repeat')}</button>
      <button class="icon-btn sm" data-qa="del" aria-label="Supprimer">${ic('trash')}</button>
    </div></article>`;
}
async function quoteAction(a, q) {
  if (a === 'new') return quoteForm();
  if (!q) return;
  if (a === 'edit') return quoteForm(q);
  if (a === 'pdf') return quotePrint(q);
  if (a === 'wa') return quoteWhatsApp(q);
  if (a === 'convert') return quoteConvert(q);
  if (a === 'client') return openClient(q.clientId);
  if (a === 'dup') {
    const c = JSON.parse(JSON.stringify(q));
    Object.assign(c, { id: uid(), num: nextQuoteNum(), date: today(), status: 'brouillon', created: Date.now(), convertedAt: null });
    if (c.clientId && !client(c.clientId)) c.clientId = null;
    c.lines.forEach(l => { l.id = uid(); });
    db.quotes.push(c); log(`Devis dupliqué : ${q.num} → ${c.num}`); save(); render(); toast(`Devis ${c.num} créé`, 'ok');
    return quoteForm(c);
  }
  if (a === 'del' && await confirmBox('Supprimer ce devis ?', `Le devis <b>${esc(q.num)}</b> sera effacé définitivement. Les clients et offres déjà créés à partir de lui ne sont pas touchés.`, 'Supprimer')) {
    db.quotes = db.quotes.filter(x => x !== q); log(`Devis supprimé : ${q.num}`); save(); render(); refreshDrawer(); toast('Devis supprimé', 'ok');
  }
}

/* Éditeur de devis */
function catalogLine(ref) {
  const [kind, id] = ref.split(':');
  if (kind === 'software') {
    const o = softById(id); if (!o) return [];
    const mode = o.sub ? 'abonnement' : 'vente';
    const out = [{ id: uid(), kind, ref: id, name: o.name, mode, price: (mode === 'abonnement' ? o.sub : o.sale) || 0, qty: 1 }];
    if (mode === 'abonnement' && o.setup > 0) out.push({ id: uid(), kind, ref: id, name: 'Mise en service · ' + o.name, mode: 'vente', price: o.setup, qty: 1 });
    return out;
  }
  const o = servById(id); if (!o) return [];
  return [{ id: uid(), kind: 'service', ref: id, name: o.name, cat: o.cat, mode: o.mode, price: o.price || 0, qty: 1 }];
}
function qLineHtml(l) {
  const modes = l.kind === 'software' ? [['abonnement', 'Abonnement / mois'], ['vente', 'Vente']] : [['mensuel', 'Mensuel'], ['oneshot', 'One-shot']];
  const col = l.kind === 'custom' ? '#e4e8ee' : itemColor(l);
  return `<div class="qline" data-lid="${l.id}">
    <span class="dot" style="color:${col};background:${col}"></span>
    <input class="input" data-lk="name" value="${esc(l.name)}" placeholder="Désignation" aria-label="Désignation">
    <select class="input" data-lk="mode" aria-label="Formule">${modes.map(([v, t]) => `<option value="${v}" ${l.mode === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <input class="input" data-lk="qty" type="number" min="1" step="1" value="${lineQty(l)}" aria-label="Quantité">
    <span class="money"><input class="input" data-lk="price" type="number" min="0" step="${moneyStep()}" inputmode="decimal" value="${dispVal(l.price)}" placeholder="Prix" aria-label="Prix unitaire"></span>
    <b class="num qline-tot">${ar(lineTotal(l))}</b>
    <button type="button" class="icon-btn sm" data-ldel aria-label="Retirer la ligne">${ic('x')}</button>
  </div>`;
}
function quoteForm(src, presetClient) {
  const isNew = !src;
  const Q = src ? JSON.parse(JSON.stringify(src)) : {
    id: uid(), num: nextQuoteNum(), date: today(), valid: 30, status: 'brouillon', discount: 0, notes: QUOTE_NOTES,
    clientId: presetClient || null, prospect: { name: '', company: '', sector: 'Hôtel', phone: '', email: '', city: 'Nosy Be' }, lines: [], created: Date.now(),
  };
  Q.prospect = Object.assign({ name: '', company: '', sector: 'Hôtel', phone: '', email: '', city: 'Nosy Be' }, Q.prospect);
  if (Q.clientId && !client(Q.clientId)) Q.clientId = null;
  let mode = Q.clientId ? 'client' : 'prospect';
  const catOptions = `<optgroup label="Logiciels">${db.catalog.software.map(o => `<option value="software:${o.id}">${esc(o.name)}</option>`).join('')}</optgroup>`
    + CATS.map(cat => { const l = db.catalog.services.filter(o => o.cat === cat); return l.length ? `<optgroup label="${esc(cat)}">${l.map(o => `<option value="service:${o.id}">${esc(o.name)} · ${ar(o.price)}${o.mode === 'mensuel' ? '/mois' : ''}</option>`).join('')}</optgroup>` : ''; }).join('');
  const ov = openLayer(`<form class="modal glass modal-xl" novalidate role="dialog" aria-modal="true">
    <div class="modal-h"><span class="kpi-ic">${ic('file')}</span><h2>${isNew ? 'Nouveau devis' : 'Devis'} <span class="qnum">${esc(Q.num)}</span></h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="modal-b">
      <div class="qhead">
        <label class="field"><span class="field-label">Date</span><input type="date" id="qDate" value="${esc(Q.date)}"></label>
        <label class="field"><span class="field-label">Validité</span><select id="qValid">${[15, 30, 45, 60, 90].map(n => `<option value="${n}" ${+Q.valid === n ? 'selected' : ''}>${n} jours</option>`).join('')}</select></label>
        <div class="field field-status"><span class="field-label">Statut</span>${seg('qstatus', [['brouillon', 'Brouillon'], ['envoye', 'Envoyé'], ['accepte', 'Accepté'], ['refuse', 'Refusé']], Q.status)}</div>
      </div>
      <div class="qsec"><div class="qsec-h"><h3>${ic('users')} Destinataire</h3>${seg('qwho', [['client', 'Client existant'], ['prospect', 'Nouveau prospect']], mode)}</div><div id="qWho"></div></div>
      <div class="qsec"><div class="qsec-h"><h3>${ic('box')} Lignes</h3>
          <div class="qadd"><select class="input" id="qAddCat"><option value="">Ajouter depuis le catalogue…</option>${catOptions}</select><button type="button" class="btn btn-sm" id="qAddFree">${ic('plus')}Ligne libre</button></div></div>
        <div class="qline qline-head"><span></span><span>Désignation</span><span>Formule</span><span>Qté</span><span>Prix unitaire</span><span>Total</span><span></span></div>
        <div id="qLines"></div></div>
      <div class="grid2">
        <label class="field"><span class="field-label">Remise (%)</span><input type="number" id="qDisc" min="0" max="100" step="1" value="${+Q.discount || 0}"></label>
        <div class="summary-tot" id="qTot"></div>
      </div>
      <label class="field"><span class="field-label">Conditions et notes (imprimées sur le devis)</span><textarea id="qNotes">${esc(Q.notes || '')}</textarea></label>
    </div>
    <div class="modal-f">${isNew ? '' : `<button type="button" class="btn btn-sm" data-a="pdf">${ic('file')}Aperçu PDF</button>`}<span class="grow"></span><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}Enregistrer</button></div></form>`);
  const linesEl = $('#qLines', ov), whoEl = $('#qWho', ov);
  const drawWho = () => {
    whoEl.innerHTML = mode === 'client'
      ? (db.clients.length ? `<label class="field"><span class="field-label">Client</span><select id="qClient">${db.clients.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${c.id}" ${c.id === Q.clientId ? 'selected' : ''}>${esc(c.name)}${c.company ? ' · ' + esc(c.company) : ''}</option>`).join('')}</select></label>` : '<div class="mini-empty">Aucun client enregistré : choisissez « Nouveau prospect ».</div>')
      : `<div class="grid3">
          <label class="field"><span class="field-label">Nom *</span><input data-pk="name" value="${esc(Q.prospect.name)}" placeholder="Ex. Hôtel Ravinala"></label>
          <label class="field"><span class="field-label">Contact</span><input data-pk="company" value="${esc(Q.prospect.company)}"></label>
          <label class="field"><span class="field-label">Secteur</span><select data-pk="sector">${SECTORS.map(s => `<option ${s === Q.prospect.sector ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
          <label class="field"><span class="field-label">Téléphone WhatsApp</span><input data-pk="phone" type="tel" value="${esc(Q.prospect.phone)}" placeholder="032 00 000 00"></label>
          <label class="field"><span class="field-label">E-mail</span><input data-pk="email" type="email" value="${esc(Q.prospect.email)}"></label>
          <label class="field"><span class="field-label">Ville</span><input data-pk="city" value="${esc(Q.prospect.city)}"></label></div>`;
    if (mode === 'client' && !Q.clientId && db.clients.length) Q.clientId = $('#qClient', ov)?.value || null;
  };
  const drawTot = () => {
    const t = qTotals(Q);
    $('#qTot', ov).innerHTML = `<div><small>Ponctuel${t.disc ? ` (remise ${t.disc} %)` : ''}</small><b class="num gold">${ar(t.oneNet)}</b></div><div><small>Récurrent / mois</small><b class="num">${ar(t.recNet)}</b></div>`;
  };
  const drawLines = () => {
    linesEl.innerHTML = Q.lines.length ? Q.lines.map(qLineHtml).join('') : '<div class="mini-empty">Ajoutez des lignes depuis le catalogue ou une ligne libre.</div>';
    paintIcons(linesEl); drawTot();
  };
  drawWho(); drawLines();
  bindSeg(ov, (k, val) => {
    if (k === 'qwho') { mode = val; if (val === 'prospect') Q.clientId = null; drawWho(); }
    if (k === 'qstatus') Q.status = val;
  });
  whoEl.addEventListener('input', e => { const k = e.target.dataset.pk; if (k) Q.prospect[k] = e.target.value; });
  whoEl.addEventListener('change', e => { if (e.target.id === 'qClient') Q.clientId = e.target.value; const k = e.target.dataset.pk; if (k) Q.prospect[k] = e.target.value; });
  $('#qAddCat', ov).addEventListener('change', e => {
    if (!e.target.value) return;
    Q.lines.push(...catalogLine(e.target.value)); e.target.value = '';
    drawLines(); linesEl.lastElementChild?.querySelector('[data-lk=price]')?.focus();
  });
  $('#qAddFree', ov).addEventListener('click', () => {
    Q.lines.push({ id: uid(), kind: 'custom', ref: 'custom', name: '', mode: 'oneshot', price: 0, qty: 1 });
    drawLines(); linesEl.lastElementChild?.querySelector('[data-lk=name]')?.focus();
  });
  const onLine = e => {
    const row = e.target.closest('[data-lid]'), k = e.target.dataset.lk; if (!row || !k) return;
    const l = Q.lines.find(x => x.id === row.dataset.lid); if (!l) return;
    l[k] = k === 'price' ? fromDisp(e.target.value) : k === 'qty' ? Math.max(1, Math.round(+e.target.value || 1)) : e.target.value;
    row.querySelector('.qline-tot').textContent = ar(lineTotal(l)); drawTot();
  };
  linesEl.addEventListener('input', onLine);
  linesEl.addEventListener('change', onLine);
  linesEl.addEventListener('click', e => {
    const d = e.target.closest('[data-ldel]'); if (!d) return;
    Q.lines = Q.lines.filter(x => x.id !== d.closest('[data-lid]').dataset.lid); drawLines();
  });
  $('#qDisc', ov).addEventListener('input', e => { Q.discount = Math.min(100, Math.max(0, +e.target.value || 0)); drawTot(); });
  ov.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'x') closeLayer(ov);
    if (a === 'pdf') { collect(); quotePrint(Q); }
  });
  const collect = () => {
    Q.date = okDate($('#qDate', ov).value) ? $('#qDate', ov).value : today();
    Q.valid = +$('#qValid', ov).value || 30;
    Q.notes = $('#qNotes', ov).value.trim();
    Q.discount = Math.min(100, Math.max(0, +$('#qDisc', ov).value || 0));
    if (mode === 'client') Q.clientId = $('#qClient', ov)?.value || null; else Q.clientId = null;
  };
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    collect();
    if (mode === 'client' && !Q.clientId) return toast('Choisissez un client ou un prospect', 'ko');
    if (mode === 'prospect' && !Q.prospect.name.trim()) { whoEl.querySelector('[data-pk=name]')?.focus(); return toast('Le nom du prospect est requis', 'ko'); }
    Q.lines = Q.lines.filter(l => (l.name || '').trim() || l.price);
    if (!Q.lines.length) return toast('Ajoutez au moins une ligne', 'ko');
    Q.lines.forEach(l => { l.name = (l.name || '').trim() || 'Prestation'; l.qty = lineQty(l); l.price = Math.max(0, +l.price || 0); });
    Q.prospect.name = Q.prospect.name.trim();
    const i = db.quotes.findIndex(x => x.id === Q.id);
    if (i > -1) db.quotes[i] = Q; else db.quotes.push(Q);
    log(`${isNew ? 'Nouveau devis' : 'Devis modifié'} : ${Q.num} · ${qWho(Q).name}`); save();
    closeLayer(ov); toast(`Devis ${Q.num} enregistré`, 'ok');
    if (route() === 'devis') render(); else refreshDrawer();
    refreshChrome();
  });
}

/* Devis imprimable (PDF via l'impression du navigateur) */
function quotePrint(q) {
  const who = qWho(q), t = qTotals(q), one = q.lines.filter(l => !lineRec(l)), rec = q.lines.filter(lineRec);
  const logo = new URL('../assets/brand/ya-logo.svg', location.href).href;
  const w = window.open('', '_blank');
  if (!w) return toast('Autorisez les fenêtres pop-up pour le devis', 'ko');
  const rows = l => `<tr><td>${esc(l.name)}</td><td class="muted">${MODE_LABEL[l.mode] || ''}</td><td class="r">${lineQty(l)}</td><td class="r">${ar(l.price)}</td><td class="r">${ar(lineTotal(l))}</td></tr>`;
  const block = (title, lines, gross, net, suffix) => lines.length ? `<h3>${title}</h3><table><thead><tr><th>Désignation</th><th>Formule</th><th class="r">Qté</th><th class="r">Prix unitaire</th><th class="r">Total</th></tr></thead><tbody>${lines.map(rows).join('')}</tbody></table>
    <div class="sub">${t.disc ? `<div>Sous-total : ${ar(gross)}${suffix}</div><div>Remise ${t.disc} % : − ${ar(gross - net)}${suffix}</div>` : ''}<div class="net">Total : ${ar(net)}${suffix}</div></div>` : '';
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Devis ${esc(q.num)}</title><meta name="robots" content="noindex">
  <style>@page{margin:16mm}body{font:14px/1.5 'Space Grotesk',system-ui,sans-serif;color:#15120c;max-width:780px;margin:30px auto;padding:0 20px}
  header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #f2b632;padding-bottom:18px}header img{height:40px}
  h1{font-size:28px;margin:0;letter-spacing:-.02em}h3{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#8a5a12;margin:26px 0 4px}.muted{color:#6d737d}
  .grid{display:flex;justify-content:space-between;margin:26px 0 6px;gap:30px}.lbl{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6d737d}
  table{width:100%;border-collapse:collapse}th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#6d737d;border-bottom:1px solid #ddd;padding:8px 6px}
  td{padding:10px 6px;border-bottom:1px solid #eee;vertical-align:top}td.r,th.r{text-align:right;white-space:nowrap}
  .sub{text-align:right;margin-top:8px;color:#444}.net{font-weight:700;font-size:16px;color:#15120c;margin-top:4px}
  .tot{display:flex;justify-content:flex-end;gap:12px;margin-top:22px}.tot div{background:#fbf5e6;border:1px solid #f2d58a;border-radius:14px;padding:12px 20px;text-align:right}.tot b{font-size:20px}
  .notes{margin-top:24px;padding:14px 16px;background:#f7f7f5;border-radius:12px;font-size:13px;white-space:pre-line}
  .sign{display:flex;justify-content:space-between;gap:30px;margin-top:34px}.sign div{flex:1;border:1px dashed #bbb;border-radius:12px;padding:12px 14px;height:110px;font-size:12px;color:#6d737d}
  footer{margin-top:30px;font-size:12px;color:#6d737d;border-top:1px solid #eee;padding-top:12px}.btn{position:fixed;top:16px;right:16px;padding:10px 18px;border-radius:999px;border:0;background:#f2b632;font-weight:600;cursor:pointer}@media print{.btn{display:none}}</style></head><body>
  <button class="btn" onclick="print()">Imprimer / PDF</button>
  <header><div><img src="${logo}" alt="YAN AGENCY"><div class="muted" style="margin-top:8px">Agence digitale · Nosy Be, Madagascar<br>yanagency-nosybe@proton.me · +261 32 19 266 59</div></div>
  <div style="text-align:right"><h1>Devis</h1><div class="muted">N° ${esc(q.num)}</div><div class="muted">Émis le ${esc(dateFr(q.date))}</div><div class="muted">Valable jusqu’au ${esc(dateFr(qExpiry(q)))}</div></div></header>
  <div class="grid"><div><div class="lbl">Destinataire</div><b style="font-size:16px">${esc(who.name || '')}</b><br>${esc(who.company || '')}${who.company ? '<br>' : ''}${esc(who.city || '')}${who.phone ? '<br>' + esc(who.phone) : ''}${who.email ? '<br>' + esc(who.email) : ''}</div></div>
  ${block('Prestations ponctuelles', one, t.one, t.oneNet, '')}
  ${block('Abonnements mensuels', rec, t.rec, t.recNet, ' / mois')}
  <div class="tot">${one.length ? `<div><div class="muted">Total ponctuel</div><b>${ar(t.oneNet)}</b></div>` : ''}${rec.length ? `<div><div class="muted">Total mensuel</div><b>${ar(t.recNet)}</b></div>` : ''}</div>
  ${q.notes ? `<div class="notes"><b>Conditions</b><br>${esc(q.notes)}</div>` : ''}
  <div class="sign"><div>YAN AGENCY</div><div>Bon pour accord — date et signature du client</div></div>
  <footer>${CUR() === 'EUR' ? `Montants en euros, convertis au taux de 1 € = ${NF.format(RATE())} Ar.<br>` : ''}Paiement par Mobile Money (MVola, Orange Money, Airtel Money) ou virement.</footer></body></html>`);
  w.document.close();
}
function quoteWhatsApp(q) {
  const who = qWho(q), t = qTotals(q);
  const lines = q.lines.map(l => `• ${l.name}${lineQty(l) > 1 ? ' × ' + lineQty(l) : ''} : ${ar(lineTotal(l))}${lineRec(l) ? ' / mois' : ''}`).join('\n');
  const text = `Bonjour ${who.name || ''},\n\nVoici votre devis YAN AGENCY n° ${q.num} :\n${lines}\n${t.disc ? `Remise : ${t.disc} %\n` : ''}\nTotal : ${qTotalsTxt(t)}\nValable jusqu’au ${dateFr(qExpiry(q))}.\n\nJe vous envoie le PDF juste après. Avez-vous des questions ?`;
  const url = waLink(who, text);
  if (!url) return toast('Ajoutez un numéro WhatsApp au destinataire', 'ko');
  window.open(url, '_blank', 'noopener');
  if (q.status === 'brouillon') { q.status = 'envoye'; log(`Devis envoyé sur WhatsApp : ${q.num}`); save(); if (route() === 'devis') render(); else refreshDrawer(); refreshChrome(); }
}
function quoteConvert(q) {
  const who = qWho(q), t = qTotals(q), existing = q.clientId && client(q.clientId);
  const hasRec = q.lines.some(lineRec);
  const ov = openLayer(`<form class="modal sm glass" novalidate><div class="modal-h"><span class="kpi-ic">${ic('check')}</span><h2>Devis accepté</h2><button type="button" class="icon-btn" data-a="x">${ic('x')}</button></div>
    <div class="modal-b"><p style="margin:0;color:var(--muted)">${existing ? `Les ${q.lines.length} ligne(s) du devis <b>${esc(q.num)}</b> seront ajoutées aux offres de <b>${esc(who.name)}</b>.` : `<b>${esc(who.name)}</b> devient client avec les ${q.lines.length} ligne(s) du devis <b>${esc(q.num)}</b>.`} Total : ${qTotalsTxt(t)}${t.disc ? ` (remise ${t.disc} % appliquée)` : ''}.</p>
      <div class="grid2"><label class="field"><span class="field-label">Début de facturation</span><input type="month" id="cvStart" value="${NOW()}"></label>
      ${hasRec ? `<label class="field"><span class="field-label">Engagement des abonnements</span><select id="cvEng">${[[0, 'Sans'], [3, '3 mois'], [6, '6 mois'], [12, '12 mois'], [24, '24 mois']].map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>` : ''}</div></div>
    <div class="modal-f"><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}${existing ? 'Ajouter au client' : 'Créer le client'}</button></div></form>`);
  ov.addEventListener('click', e => { if (e.target.closest('[data-a=x]')) closeLayer(ov); });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    const start = okMonth($('#cvStart', ov).value) ? $('#cvStart', ov).value : NOW();
    const eng = +($('#cvEng', ov)?.value || 0), f = 1 - t.disc / 100;
    let c = existing;
    if (!c) {
      const p = q.prospect || {};
      c = { id: uid(), name: p.name || 'Client', company: p.company || '', sector: p.sector || 'Autre', city: p.city || 'Nosy Be', phone: p.phone || '', email: p.email || '', since: start, notes: `Créé depuis le devis ${q.num}`, status: 'actif', created: Date.now(), items: [] };
      db.clients.push(c);
    } else if (c.status === 'prospect') c.status = 'actif';
    for (const l of q.lines) {
      const kind = l.kind === 'software' ? 'software' : 'service', rec = lineRec(l);
      c.items.push({ id: uid(), kind, ref: l.ref || 'custom', name: lineQty(l) > 1 ? `${l.name} × ${lineQty(l)}` : l.name, cat: kind === 'service' ? (l.cat || 'Autres') : undefined,
        mode: l.mode, price: Math.round(lineTotal(l) * f), start, end: null, eng: rec ? eng : 0 });
    }
    Object.assign(q, { status: 'accepte', clientId: c.id, convertedAt: Date.now() });
    log(`Devis ${q.num} accepté → ${c.name}`); save();
    closeLayer(ov); toast(`${c.name} : offres créées depuis ${q.num}`, 'ok');
    render(); setTimeout(() => openClient(c.id), 260);
  });
}

/* ================= Dépenses et marge ================= */
const EXP_CATS = [
  { id: 'pub', label: 'Budget pub', color: '#ff6b9a' },
  { id: 'ia', label: 'IA / API', color: '#b28cff' },
  { id: 'hosting', label: 'Hébergement & domaine', color: '#4fd1e8' },
  { id: 'tools', label: 'Outils & abonnements', color: '#6fa4ff' },
  { id: 'freelance', label: 'Sous-traitance', color: '#ffb547' },
  { id: 'travel', label: 'Déplacement', color: '#ff8a5b' },
  { id: 'material', label: 'Matériel', color: '#c3c8d0' },
  { id: 'other', label: 'Autre', color: '#7c838e' },
];
const expCat = id => EXP_CATS.find(c => c.id === id) || EXP_CATS[EXP_CATS.length - 1];
const expIn = (x, m) => x.freq === 'mensuel' ? x.start <= m && (!x.end || m <= x.end) : x.start === m;
const yearMonths = y => Array.from({ length: 12 }, (_, i) => y + '-' + String(i + 1).padStart(2, '0'));
// Offres pour la rentabilité : mêmes regroupements que « Répartition du récurrent » (logiciel par nom, prestation par catégorie)
function offerGroups() {
  const set = new Set([...db.catalog.software.map(s => s.name), ...CATS, ...EXTRA.map(e => e.cat)]);
  db.clients.forEach(c => c.items.forEach(it => set.add(itemGroup(it))));
  return [...set];
}
const groupColor = g => (db.catalog.software.find(s => s.name === g) || {}).color || CAT_COLOR[g] || '#c3c8d0';
function profitStats(y, paidOnly) {
  const ms = yearMonths(y);
  const r = { rev: 0, exp: 0, months: ms.map(m => ({ m, rev: 0, exp: 0 })), clients: {}, groups: {}, cats: {}, general: 0, unassigned: 0 };
  const C = id => (r.clients[id] = r.clients[id] || { rev: 0, exp: 0 });
  const G = g => (r.groups[g] = r.groups[g] || { rev: 0, exp: 0 });
  for (const c of db.clients) {
    if (!billable(c)) continue;
    for (const it of c.items) ms.forEach((m, i) => {
      if (!dueIn(it, m) || (paidOnly && !isPaid(it, m))) return;
      r.rev += it.price; r.months[i].rev += it.price; C(c.id).rev += it.price; G(itemGroup(it)).rev += it.price;
    });
  }
  for (const x of db.expenses) ms.forEach((m, i) => {
    if (!expIn(x, m)) return;
    const a = x.amount;
    r.exp += a; r.months[i].exp += a; r.cats[x.cat] = (r.cats[x.cat] || 0) + a;
    if (x.clientId && client(x.clientId)) C(x.clientId).exp += a; else r.general += a;
    if (x.offer) G(x.offer).exp += a; else r.unassigned += a;
  });
  r.margin = r.rev - r.exp; r.rate = r.rev ? r.margin / r.rev * 100 : 0;
  return r;
}
const marginPct = (rev, exp) => rev ? Math.round((rev - exp) / rev * 100) : (exp ? -100 : 0);
const expYearTotal = (x, y) => sum(yearMonths(y).filter(m => expIn(x, m)), () => x.amount);

function vDepenses(v) {
  const y = ui.year, cur = NOW().slice(0, 4), b = yearBounds(), paid = ui.margeBase === 'paid';
  const P = profitStats(y, paid);
  const neg = P.margin < 0;
  v.innerHTML = `
    <div class="toolbar">
      <div class="year-nav"><button class="icon-btn sm" data-year="-1" aria-label="Année précédente" ${+y <= Math.min(b.min, ...db.expenses.map(x => +x.start.slice(0, 4))) ? 'disabled' : ''}>${ic('left')}</button><b class="num">${esc(y)}</b><button class="icon-btn sm" data-year="1" aria-label="Année suivante" ${+y >= b.max ? 'disabled' : ''}>${ic('right')}</button>${y !== cur ? `<button class="btn btn-sm btn-ghost" data-year="0">${esc(cur)}</button>` : ''}</div>
      ${seg('mb', [['billed', 'Facturé'], ['paid', 'Encaissé']], paid ? 'paid' : 'billed')}
      <span class="grow"></span><button class="btn btn-gold" id="expNew">${ic('plus')}Nouvelle dépense</button>
    </div>
    <div class="kpis stagger">
      ${kpi('wallet', `Chiffre d'affaires ${y}`, P.rev, 'ar', paid ? 'encaissé' : 'facturé, payé ou non')}
      ${kpi('trendDown', `Dépenses ${y}`, P.exp, 'ar', `${db.expenses.filter(x => yearMonths(y).some(m => expIn(x, m))).length} dépense(s) sur l'année`, '', '#ff5470', 'rgba(255,84,112,.22)')}
      ${kpi(neg ? 'alert' : 'trend', 'Marge nette', P.margin, 'ar', neg ? 'les dépenses dépassent le chiffre d’affaires' : 'chiffre d’affaires − dépenses', '', neg ? '#ff5470' : '#2fd47e', neg ? 'rgba(255,84,112,.22)' : 'rgba(47,212,126,.25)')}
      ${kpi('target', 'Taux de marge', Math.max(0, Math.round(P.rate)), 'pct', P.rev ? (neg ? `négatif : ${Math.round(P.rate)} %` : `sur ${ar(P.rev)}`) : 'pas de chiffre d’affaires', '', '#6fa4ff', 'rgba(31,95,191,.3)')}
    </div>
    <div class="dash">
      <div class="dash-col stagger">
        <div class="card glass"><div class="card-h"><div><h2>Chiffre d’affaires, dépenses et marge</h2><small>par mois · ${esc(y)}</small></div>
          <div class="chart-legend"><span><i style="background:var(--metal-or)"></i>CA</span><span><i style="background:#ff5470"></i>Dépenses</span><span><i style="background:#2fd47e"></i>Marge</span></div></div>
          <div class="chart" id="pChart">${profitChartSvg(P)}<div class="chart-tip glass" id="pTip"></div></div></div>
        <div class="card glass"><div class="card-h"><h2>Rentabilité par client</h2><small>${esc(y)}</small></div>${profitTable(
          Object.entries(P.clients).map(([id, s]) => ({ c: client(id), ...s })).filter(x => x.c).sort((a, b) => (b.rev - b.exp) - (a.rev - a.exp)).map(x => ({ head: `${avatar(x.c)}<div class="row-main"><b>${esc(x.c.name)}</b></div>`, id: x.c.id, rev: x.rev, exp: x.exp })),
          P.general ? { label: 'Frais généraux (sans client)', exp: P.general } : null, 'Aucun chiffre d’affaires ni dépense client cette année.')}</div>
      </div>
      <div class="dash-col stagger">
        <div class="card glass"><div class="card-h"><h2>Rentabilité par offre</h2><small>${esc(y)}</small></div>${profitTable(
          Object.entries(P.groups).sort((a, b) => (b[1].rev - b[1].exp) - (a[1].rev - a[1].exp)).map(([g, s]) => ({ head: `<span class="dot" style="color:${groupColor(g)};background:${groupColor(g)}"></span><div class="row-main"><b>${esc(g)}</b></div>`, rev: s.rev, exp: s.exp })),
          P.unassigned ? { label: 'Dépenses sans offre', exp: P.unassigned } : null, 'Rien à afficher pour cette année.')}</div>
        <div class="card glass"><div class="card-h"><h2>Dépenses par catégorie</h2></div>
          ${P.exp ? `<div class="mix-bars">${EXP_CATS.filter(c => P.cats[c.id]).sort((a, b) => P.cats[b.id] - P.cats[a.id]).map(c => `<div class="mix-row"><div class="mix-row-h"><span><i style="background:${c.color}"></i>${c.label}</span><b class="num">${ar(P.cats[c.id])} · ${Math.round(P.cats[c.id] / P.exp * 100)} %</b></div><div class="mix-track"><i style="--w:${P.cats[c.id] / P.exp * 100}%;background:${c.color}"></i></div></div>`).join('')}</div>` : '<div class="mini-empty">Aucune dépense cette année.</div>'}</div>
      </div>
    </div>
    <div class="section-t" style="margin-top:22px"><h2>Dépenses ${esc(y)}</h2>
      <label class="search-in" style="max-width:300px">${ic('search')}<input class="input" id="expQ" placeholder="Filtrer…" value="${esc(ui.expQ || '')}"></label></div>
    <div class="list exp-list" id="expList"></div>`;
  const drawList = () => {
    const q = (ui.expQ || '').toLowerCase();
    const list = db.expenses.filter(x => yearMonths(y).some(m => expIn(x, m))).filter(x => {
      const c = x.clientId && client(x.clientId);
      return !q || [x.label, expCat(x.cat).label, c && c.name, x.offer, x.note].join(' ').toLowerCase().includes(q);
    }).sort((a, b) => b.start.localeCompare(a.start) || (b.created || 0) - (a.created || 0));
    $('#expList', v).innerHTML = list.length ? list.map(x => expenseRow(x, y)).join('') : `<div class="mini-empty">${db.expenses.length ? 'Aucune dépense ne correspond.' : 'Aucune dépense saisie. Ajoutez vos frais (pub, IA, hébergement, sous-traitance…) pour voir votre marge réelle.'}</div>`;
    paintIcons($('#expList', v));
  };
  drawList();
  $('#expQ', v).addEventListener('input', e => { ui.expQ = e.target.value; drawList(); });
  $('#expNew', v).onclick = () => expenseForm();
  bindSeg(v, (k, val) => { if (k === 'mb') { ui.margeBase = val; render(); } });
  bindProfitChart(v, P);
  v.addEventListener('click', e => {
    const yb = e.target.closest('[data-year]');
    if (yb && !yb.disabled) { const d = +yb.dataset.year; ui.year = d === 0 ? cur : String(+ui.year + d); return render(); }
    const ed = e.target.closest('[data-xedit]'); if (ed) return expenseForm(db.expenses.find(x => x.id === ed.dataset.xedit));
    const op = e.target.closest('[data-popen]'); if (op) return openClient(op.dataset.popen);
  });
}
function profitTable(rows, extra, empty) {
  if (!rows.length && !extra) return `<div class="mini-empty">${empty}</div>`;
  const maxRev = Math.max(1, ...rows.map(r => r.rev));
  return `<div class="ptable"><div class="prow prow-h"><span></span><span>CA</span><span>Dépenses</span><span>Marge</span></div>
    ${rows.map(r => { const m = r.rev - r.exp, pc = marginPct(r.rev, r.exp); return `<div class="prow" ${r.id ? `data-popen="${r.id}" style="cursor:pointer"` : ''}>
      <span class="prow-name">${r.head}</span><span class="num">${ar(r.rev)}</span><span class="num" style="color:${r.exp ? 'var(--ko)' : 'var(--faint)'}">${r.exp ? '− ' + ar(r.exp) : '—'}</span>
      <span class="num prow-m" style="color:${m < 0 ? 'var(--ko)' : 'var(--ok)'}">${ar(m)}<small>${r.rev ? pc + ' %' : ''}</small></span>
      <i class="prow-bar"><b style="width:${Math.max(0, r.rev / maxRev * 100)}%"></b><b class="neg" style="width:${Math.min(100, r.exp / maxRev * 100)}%"></b></i></div>`; }).join('')}
    ${extra ? `<div class="prow prow-x"><span class="prow-name"><span class="dot" style="color:#7c838e;background:#7c838e"></span><div class="row-main"><b>${extra.label}</b></div></span><span class="num">—</span><span class="num" style="color:var(--ko)">− ${ar(extra.exp)}</span><span class="num prow-m" style="color:var(--ko)">${ar(-extra.exp)}</span></div>` : ''}</div>`;
}
function expenseRow(x, y) {
  const c = x.clientId && client(x.clientId), cat = expCat(x.cat);
  const when = x.freq === 'mensuel' ? `Mensuel depuis ${mLong(x.start)}${x.end ? ' jusqu’à ' + mLong(x.end) : ''}` : mLong(x.start);
  return `<li class="row" data-xedit="${x.id}" style="cursor:pointer"><span class="dot" style="color:${cat.color};background:${cat.color}"></span>
    <div class="row-main"><b>${esc(x.label)}</b><small>${esc(cat.label)} · ${esc(when)}${c ? ' · ' + esc(c.name) : ' · frais généraux'}${x.offer ? ' · ' + esc(x.offer) : ''}${x.note ? ' · ' + esc(x.note) : ''}</small></div>
    <div class="row-end"><b class="num" style="color:var(--ko)">− ${ar(x.amount)}${x.freq === 'mensuel' ? '<small class="muted"> /mois</small>' : ''}</b>${x.freq === 'mensuel' ? `<small class="muted" style="display:block;font-size:11px">${ar(expYearTotal(x, y))} en ${esc(y)}</small>` : ''}</div>
    <button class="icon-btn sm" aria-label="Modifier">${ic('edit')}</button></li>`;
}
function profitChartSvg(P) {
  const W = 720, H = 230, L = 50, B = 26, T = 10, iw = W - L - 6, ih = H - B - T, ms = P.months, now = NOW();
  const max = Math.max(1, ...ms.map(x => Math.max(x.rev, x.exp))) * 1.15, min = Math.min(0, ...ms.map(x => x.rev - x.exp)) * 1.15;
  const span = max - min, y = v => T + (max - v) / span * ih, bw = iw / 12, w = Math.min(14, bw * .3);
  let g = '';
  for (let i = 0; i <= 4; i++) { const val = min + span / 4 * i, yy = y(val); g += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="3 5"/><text x="${L - 8}" y="${yy + 4}" text-anchor="end" font-size="10.5" fill="var(--faint)">${val < 0 ? '−' : ''}${arShort(Math.abs(val))}</text>`; }
  const y0 = y(0);
  let bars = '', lbl = '', hit = '';
  ms.forEach((x, i) => {
    const cx = L + bw * i + bw / 2, d = (i * .04).toFixed(2);
    bars += `<rect class="bar" style="animation-delay:${d}s" x="${cx - w - 1}" y="${y(x.rev)}" width="${w}" height="${Math.max(0, y0 - y(x.rev))}" rx="4" fill="url(#gBar)"/>
      <rect class="bar" style="animation-delay:${d}s" x="${cx + 1}" y="${y(x.exp)}" width="${w}" height="${Math.max(0, y0 - y(x.exp))}" rx="4" fill="#ff5470" opacity=".85"/>`;
    lbl += `<text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${x.m === now ? 'var(--or)' : 'var(--faint)'}" font-weight="${x.m === now ? 600 : 400}">${mShort(x.m)}</text>`;
    hit += `<rect data-i="${i}" x="${L + bw * i}" y="${T}" width="${bw}" height="${ih}" fill="transparent"/>`;
  });
  const pts = ms.map((x, i) => [L + bw * i + bw / 2, y(x.rev - x.exp)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gBar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#f2b632"/><stop offset="1" stop-color="#b07a16"/></linearGradient></defs>
    ${g}<line x1="${L}" x2="${W}" y1="${y0}" y2="${y0}" stroke="var(--line-2)"/>${bars}<path class="line" d="${line}" fill="none" stroke="#2fd47e" stroke-width="2.2"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="var(--bg)" stroke="#2fd47e" stroke-width="2"/>`).join('')}${lbl}<g>${hit}</g></svg>`;
}
function bindProfitChart(v, P) {
  const ch = $('#pChart', v); if (!ch) return;
  const tip = $('#pTip', v);
  ch.addEventListener('mousemove', e => {
    const r = e.target.closest('[data-i]'); if (!r) { tip.classList.remove('on'); return; }
    const x = P.months[+r.dataset.i], m = x.rev - x.exp;
    tip.innerHTML = `<b style="text-transform:capitalize">${esc(mLong(x.m))}</b>CA : ${ar(x.rev)}<br>Dépenses : <span style="color:var(--ko)">${ar(x.exp)}</span><br>Marge : <span style="color:${m < 0 ? 'var(--ko)' : 'var(--ok)'}">${ar(m)}</span>`;
    const b = ch.getBoundingClientRect(); let px = e.clientX - b.left + 14; if (px > b.width - 190) px -= 210;
    tip.style.left = px + 'px'; tip.style.top = Math.max(0, e.clientY - b.top - 60) + 'px'; tip.classList.add('on');
  });
  ch.addEventListener('mouseleave', () => tip.classList.remove('on'));
}

/* Saisie / modification d'une dépense */
function expenseForm(src, presetClient) {
  const isNew = !src;
  const X = src ? JSON.parse(JSON.stringify(src)) : { id: uid(), label: '', cat: 'pub', amount: 0, freq: 'ponctuel', start: NOW(), end: null, clientId: presetClient || null, offer: '', note: '', created: Date.now() };
  const groups = offerGroups();
  const ov = openLayer(`<form class="modal glass" novalidate role="dialog" aria-modal="true">
    <div class="modal-h"><span class="kpi-ic" style="color:var(--ko)">${ic('trendDown')}</span><h2>${isNew ? 'Nouvelle dépense' : 'Modifier la dépense'}</h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="modal-b">
      <div class="field"><span class="field-label">Catégorie</span>${seg('xCat', EXP_CATS.map(c => [c.id, c.label]), X.cat)}</div>
      <div class="grid2">
        <label class="field"><span class="field-label">Libellé *</span><input id="xLabel" value="${esc(X.label)}" placeholder="Ex. Campagne Facebook décembre"></label>
        <label class="field money"><span class="field-label">Montant *</span><input id="xAmount" type="number" min="0" step="${moneyStep()}" inputmode="decimal" value="${dispVal(X.amount)}" placeholder="0"></label>
      </div>
      <div class="field"><span class="field-label">Fréquence</span>${seg('xFreq', [['ponctuel', 'Ponctuelle'], ['mensuel', 'Tous les mois']], X.freq)}</div>
      <div class="grid2">
        <label class="field"><span class="field-label" id="xStartL">${X.freq === 'mensuel' ? 'Depuis' : 'Mois'}</span><input id="xStart" type="month" value="${esc(X.start)}"></label>
        <label class="field" id="xEndWrap" ${X.freq === 'mensuel' ? '' : 'hidden'}><span class="field-label">Jusqu’à (facultatif)</span><input id="xEnd" type="month" value="${esc(X.end || '')}"></label>
      </div>
      <div class="grid2">
        <label class="field"><span class="field-label">Client concerné</span><select id="xClient"><option value="">Aucun · frais généraux</option>${db.clients.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${c.id}" ${c.id === X.clientId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
        <label class="field"><span class="field-label">Offre concernée</span><select id="xOffer"><option value="">Aucune</option>${groups.map(g => `<option ${g === X.offer ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
      </div>
      <label class="field"><span class="field-label">Note (facultatif)</span><input id="xNote" value="${esc(X.note || '')}" placeholder="Ex. facture n°, fournisseur…"></label>
    </div>
    <div class="modal-f">${isNew ? '' : `<button type="button" class="btn btn-sm btn-danger" data-a="del">${ic('trash')}Supprimer</button>`}<span class="grow"></span><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}${isNew ? 'Ajouter' : 'Enregistrer'}</button></div></form>`);
  const $o = s => $(s, ov);
  $o('[data-seg=xCat]').classList.add('seg-chips');
  // Suggestion d'offre selon la catégorie, tant que l'utilisateur n'a rien choisi
  const SUGGEST = { pub: 'Marketing', hosting: 'Site web', ia: 'Automatisation' };
  let offerTouched = !!X.offer;
  $o('#xOffer').addEventListener('change', () => { offerTouched = true; });
  bindSeg(ov, (k, val) => {
    if (k === 'xCat') { X.cat = val; if (!offerTouched && SUGGEST[val] && groups.includes(SUGGEST[val])) $o('#xOffer').value = SUGGEST[val]; }
    if (k === 'xFreq') { X.freq = val; $o('#xEndWrap').hidden = val !== 'mensuel'; $o('#xStartL').textContent = val === 'mensuel' ? 'Depuis' : 'Mois'; }
  });
  ov.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'x') closeLayer(ov);
    if (a === 'del' && await confirmBox('Supprimer cette dépense ?', `<b>${esc(X.label)}</b> sera retirée de vos comptes.`, 'Supprimer')) {
      db.expenses = db.expenses.filter(x => x.id !== X.id); log(`Dépense supprimée : ${X.label}`); save();
      closeLayer(ov); render(); refreshDrawer(); toast('Dépense supprimée', 'ok');
    }
  });
  $('form', ov).addEventListener('submit', e => {
    e.preventDefault();
    X.label = $o('#xLabel').value.trim();
    X.amount = fromDisp($o('#xAmount').value);
    X.start = okMonth($o('#xStart').value) ? $o('#xStart').value : NOW();
    X.end = X.freq === 'mensuel' && okMonth($o('#xEnd').value) ? $o('#xEnd').value : null;
    X.clientId = $o('#xClient').value || null;
    X.offer = $o('#xOffer').value || '';
    X.note = $o('#xNote').value.trim();
    if (!X.label) { $o('#xLabel').focus(); return toast('Le libellé est requis', 'ko'); }
    if (!(X.amount > 0)) { $o('#xAmount').focus(); return toast('Indiquez le montant', 'ko'); }
    if (X.end && X.end < X.start) return toast('La fin doit être après le début', 'ko');
    const i = db.expenses.findIndex(x => x.id === X.id);
    if (i > -1) db.expenses[i] = X; else db.expenses.push(X);
    log(`${isNew ? 'Dépense ajoutée' : 'Dépense modifiée'} : ${X.label} · ${ar(X.amount)}${X.freq === 'mensuel' ? '/mois' : ''}`); save();
    closeLayer(ov); toast(isNew ? 'Dépense ajoutée' : 'Dépense enregistrée', 'ok');
    render(); refreshDrawer();
  });
  requestAnimationFrame(() => $o('#xLabel').focus());
}

/* ================= Vue : Catalogue ================= */
function vCatalogue(v) {
  v.innerHTML = `
    <p class="muted" style="margin:0 0 18px">Tarifs proposés par défaut lors de l’ajout d’une offre. Les modifier ne change pas les prix déjà convenus avec vos clients.</p>
    <div class="section-t"><h2>Logiciels</h2><button class="btn btn-sm" data-add="software">${ic('plus')}Ajouter un logiciel</button></div>
    <div class="cat-grid stagger" id="catSoft">${db.catalog.software.map(o => `
      <div class="cat-item glass" data-sid="${o.id}">
        <div class="cat-item-h"><input type="color" data-f="color" value="${esc(o.color)}" style="width:26px;height:26px;border:0;padding:0;background:none;border-radius:8px;cursor:pointer" aria-label="Couleur"><input class="input" data-f="name" value="${esc(o.name)}" aria-label="Nom"><button class="icon-btn sm" data-del="${o.id}" aria-label="Supprimer">${ic('trash')}</button></div>
        <label class="field"><span class="field-label">Description</span><input data-f="desc" value="${esc(o.desc || '')}"></label>
        <div class="grid3"><label class="field money"><span class="field-label">Abonnement</span><input data-f="sub" type="number" min="0" step="${moneyStep()}" value="${dispVal(o.sub)}" placeholder="—"></label>
        <label class="field money"><span class="field-label">Vente</span><input data-f="sale" type="number" min="0" step="${moneyStep()}" value="${dispVal(o.sale)}" placeholder="—"></label>
        <label class="field money"><span class="field-label">Mise en service</span><input data-f="setup" type="number" min="0" step="${moneyStep()}" value="${dispVal(o.setup)}" placeholder="—"></label></div>
      </div>`).join('')}</div>
    <div class="section-t"><h2>Prestations</h2><button class="btn btn-sm" data-add="service">${ic('plus')}Ajouter une prestation</button></div>
    <div class="cat-grid stagger" id="catServ">${db.catalog.services.map(o => `
      <div class="cat-item glass" data-vid="${o.id}">
        <div class="cat-item-h"><span class="dot" style="color:${CAT_COLOR[o.cat]};background:${CAT_COLOR[o.cat]}"></span><input class="input" data-f="name" value="${esc(o.name)}" aria-label="Nom"><button class="icon-btn sm" data-del="${o.id}" aria-label="Supprimer">${ic('trash')}</button></div>
        <div class="grid2"><label class="field"><span class="field-label">Catégorie</span><select data-f="cat">${CATS.map(x => `<option ${x === o.cat ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label class="field money"><span class="field-label">Tarif</span><input data-f="price" type="number" min="0" step="${moneyStep()}" value="${dispVal(o.price)}"></label></div>
        <div class="field"><span class="field-label">Facturation par défaut</span>${seg('mode-' + o.id, [['mensuel', 'Mensuel'], ['oneshot', 'One-shot']], o.mode)}</div>
      </div>`).join('')}</div>
    <div style="margin-top:22px"><button class="btn btn-sm btn-ghost" id="catReset">${ic('repeat')}Rétablir les tarifs du site</button></div>`;
  let t = 0;
  const later = () => { clearTimeout(t); t = setTimeout(() => { save(); toast('Catalogue enregistré', 'ok'); }, 700); };
  v.addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f) return;
    const s = e.target.closest('[data-sid]'), w = e.target.closest('[data-vid]');
    const o = s ? softById(s.dataset.sid) : servById(w.dataset.vid);
    o[f] = ['sub', 'sale', 'setup', 'price'].includes(f) ? fromDisp(e.target.value) : e.target.value;
    if (f === 'cat') { const d = w.querySelector('.dot'); d.style.color = d.style.background = CAT_COLOR[o.cat]; }
    later();
  });
  v.addEventListener('change', e => { if (e.target.dataset.f === 'cat') v.dispatchEvent(new Event('input')); });
  bindSeg(v, (k, val) => { const o = servById(k.replace('mode-', '')); if (o) { o.mode = val; later(); } });
  v.addEventListener('click', async e => {
    const add = e.target.closest('[data-add]')?.dataset.add, del = e.target.closest('[data-del]')?.dataset.del;
    if (add === 'software') { db.catalog.software.push({ id: uid(), name: 'Nouveau logiciel', desc: '', color: '#f2b632', sub: 0, sale: 0, setup: 0 }); save(); render(); }
    if (add === 'service') { db.catalog.services.push({ id: uid(), name: 'Nouvelle prestation', cat: 'Community management', mode: 'mensuel', price: 0, desc: '' }); save(); render(); }
    if (del && await confirmBox('Retirer du catalogue ?', 'Les clients qui ont déjà cette offre la gardent.', 'Retirer')) {
      db.catalog.software = db.catalog.software.filter(x => x.id !== del); db.catalog.services = db.catalog.services.filter(x => x.id !== del); save(); render();
    }
    if (e.target.closest('#catReset') && await confirmBox('Rétablir les tarifs du site ?', 'Le catalogue reprend les offres et prix publiés sur yan-agency.com. Vos clients ne changent pas.', 'Rétablir', false)) {
      db.catalog = defaults().catalog; save(); render(); toast('Catalogue rétabli', 'ok');
    }
  });
}

/* ================= Vue : Paramètres ================= */
function vParametres(v) {
  const ideas = [
    ['Synchronisation cloud', 'Firebase Auth + Firestore : mêmes données sur téléphone et ordinateur, sauvegarde automatique.'],
    ['Paiements Mobile Money', 'Noter le moyen (MVola, Orange Money, Airtel Money, espèces) et la référence de transaction.'],
    ['Relances automatiques', 'Rappel WhatsApp programmé le 1er et le 5 du mois pour chaque mensualité ouverte.'],
    ['Devis → client en 1 clic', 'Créer un devis PDF depuis le catalogue, le convertir en client à la signature.'],
    ['Portail client', 'Lien privé où le client voit ses factures, ses publications prévues et peut valider.'],
    ['Planning CM intégré', 'Calendrier des publications par client, relié à Octo, avec statut de validation.'],
    ['Suivi du temps', 'Chronomètre par prestation pour mesurer la rentabilité réelle de chaque client.'],
  ];
  v.innerHTML = `<div class="set-grid stagger">
    ${CLOUD_ON && localStorage.getItem(DB_KEY) && !localStorage.getItem('ya-admin-migrated') ? `<div class="card glass"><div class="card-h"><h2>${ic('upload')} Ancienne console</h2></div>
      <p>Des données saisies avant la synchronisation sont encore dans ce navigateur. Entrez l’ancien mot de passe de la console pour les ajouter au cloud (les clients déjà présents ne sont pas dupliqués).</p>
      <form id="migForm" class="set-acts" novalidate><input type="text" name="username" autocomplete="username" value="Yan Agency" hidden>
        <label class="field" style="flex:1;min-width:180px"><span class="field-label">Ancien mot de passe</span><input type="password" id="migPass" autocomplete="current-password"></label>
        <button class="btn btn-sm btn-gold" style="align-self:flex-end">${ic('upload')}Importer dans le cloud</button></form></div>` : ''}
    <div class="card glass"><div class="card-h"><h2>${ic('db')} Sauvegarde</h2></div>
      <p>${CLOUD_ON ? 'Données synchronisées dans Firebase (Firestore), réservées à votre compte et disponibles hors ligne. Un export de temps en temps reste une bonne assurance.' : 'Les données sont chiffrées dans ce navigateur uniquement. Exportez une sauvegarde régulièrement (fichier non chiffré : gardez-le en lieu sûr).'}</p>
      <div class="set-acts"><button class="btn btn-sm" id="exJson">${ic('download')}Exporter (.json)</button><label class="btn btn-sm">${ic('upload')}Importer<input type="file" id="imJson" accept="application/json,.json" hidden></label><button class="btn btn-sm" id="exCsv">${ic('download')}CSV du mois</button></div></div>
    <div class="card glass"><div class="card-h"><h2>${ic('wallet')} Devise</h2></div>
      <p>Les montants sont enregistrés en ariary. Choisissez la devise d’affichage et de saisie : tableaux, paiements, catalogue, factures et relances suivent.</p>
      <div class="set-acts">${seg('currency', [['MGA', 'Ariary (Ar)'], ['EUR', 'Euro (€)']], CUR())}</div>
      <div class="set-acts" style="margin-top:14px;align-items:flex-end">
        <label class="field" style="width:170px"><span class="field-label">Taux : 1 € =</span><span class="money rate-in"><input id="rateIn" type="number" min="1" step="1" value="${RATE()}"></span></label>
        <button class="btn btn-sm" id="rateLive">${ic('repeat')}Taux du jour</button>
      </div></div>
    <div class="card glass"><div class="card-h"><h2>${ic('key')} Mot de passe</h2></div>
      <form id="pwForm" class="set-acts" style="flex-direction:column;align-items:stretch" novalidate>
        <input type="text" name="username" autocomplete="username" value="Yan Agency" hidden>
        <label class="field"><span class="field-label">Mot de passe actuel</span><input type="password" id="pw0" autocomplete="current-password"></label>
        <div class="grid2"><label class="field"><span class="field-label">Nouveau (10 car. min.)</span><input type="password" id="pw1" autocomplete="new-password"></label>
        <label class="field"><span class="field-label">Confirmer</span><input type="password" id="pw2" autocomplete="new-password"></label></div>
        <button class="btn btn-sm btn-gold" style="align-self:flex-start">${ic('check')}Changer le mot de passe</button></form></div>
    <div class="card glass"><div class="card-h"><h2>${ic('lock')} Sécurité</h2></div>
      <p>Verrouillage automatique après une période sans activité.</p>
      <div class="set-acts">${seg('lock', [['5', '5 min'], ['15', '15 min'], ['30', '30 min'], ['60', '1 h'], ['0', 'Jamais']], String(db.settings.lock))}</div>
      <div class="set-acts" style="margin-top:14px"><button class="btn btn-sm" id="logout">${ic('logout')}Se déconnecter</button></div></div>
    <div class="card glass"><div class="card-h"><h2>${ic('zap')} Données</h2></div>
      <p>${db.clients.length} client${db.clients.length > 1 ? 's' : ''} · ${Object.keys(db.pay).length} paiement${Object.keys(db.pay).length > 1 ? 's' : ''} pointé${Object.keys(db.pay).length > 1 ? 's' : ''}.</p>
      <div class="set-acts"><button class="btn btn-sm" id="demo">${ic('spark')}Charger la démo</button><button class="btn btn-sm btn-danger" id="wipe">${ic('trash')}Tout effacer</button></div></div>
    <div class="card glass" style="grid-column:1/-1"><div class="card-h"><h2>${ic('star')} Prochaines fonctionnalités proposées</h2><small>feuille de route</small></div>
      <div class="ideas">${ideas.map(([t, d]) => `<div class="idea"><b>${t}</b><span>${d}</span></div>`).join('')}</div></div>
    <div class="card glass" style="grid-column:1/-1"><div class="card-h"><h2>${ic('clock')} Activité récente</h2></div>
      ${db.log.length ? `<ul class="list">${db.log.slice(0, 10).map(l => `<li class="row"><div class="row-main"><span>${esc(l.msg)}</span></div><small class="muted">${new Date(l.t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small></li>`).join('')}</ul>` : '<div class="mini-empty">Rien pour l’instant.</div>'}</div>
  </div>`;
  $('#rateIn', v).addEventListener('change', e => {
    const r = Math.round(+e.target.value);
    if (!(r > 0)) { e.target.value = RATE(); return toast('Taux invalide', 'ko'); }
    db.settings.rate = r; save(); refreshChrome(); toast(`Taux enregistré : 1 € = ${NF.format(r)} Ar`, 'ok');
  });
  $('#rateLive', v).addEventListener('click', async e => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const j = await (await fetch('https://open.er-api.com/v6/latest/EUR')).json();
      const r = Math.round(j && j.rates && j.rates.MGA);
      if (!(r > 0)) throw 0;
      db.settings.rate = r; save(); $('#rateIn', v).value = r; refreshChrome();
      toast(`Taux du jour : 1 € = ${NF.format(r)} Ar`, 'ok');
    } catch (x) { toast('Taux du jour indisponible : saisissez-le à la main', 'ko'); }
    finally { btn.disabled = false; }
  });
  bindSeg(v, (k, val) => { if (k === 'currency') return setCurrency(val); if (k === 'lock') { db.settings.lock = +val; save(); armIdle(); toast('Verrouillage : ' + (val === '0' ? 'désactivé' : val + ' min'), 'ok'); } });
  $('#exJson', v).onclick = exportJson;
  $('#exCsv', v).onclick = exportCsv;
  $('#imJson', v).onchange = importJson;
  $('#migForm', v)?.addEventListener('submit', async e => {
    e.preventDefault();
    const pass = $('#migPass', v).value, cred = getCred();
    let local;
    try { local = await loadDb(await dataKey(pass, cred.salt)); } catch (x) { return toast('Ancien mot de passe incorrect', 'ko'); }
    const have = new Set(db.clients.map(c => c.id));
    const add = local.clients.filter(c => !have.has(c.id));
    add.forEach(c => db.clients.push(c));
    const ids = new Set(add.flatMap(c => c.items.map(i => i.id)));
    for (const k in local.pay) if (ids.has(k.slice(0, k.indexOf('|')))) db.pay[k] = local.pay[k];
    log(`Import ancienne console : ${add.length} client(s)`); save();
    localStorage.setItem('ya-admin-migrated', '1');   // l'ancienne copie reste dans le navigateur, on masque seulement la carte
    render(); toast(`${add.length} client(s) importé(s) dans le cloud`, 'ok');
  });
  $('#logout', v).onclick = () => lock('Déconnecté.');
  $('#demo', v).onclick = loadDemo;
  $('#wipe', v).onclick = async () => {
    if (await confirmBox('Tout effacer ?', 'Tous les clients, offres et paiements de cette console seront supprimés définitivement. Exportez une sauvegarde avant si besoin.', 'Tout effacer')) {
      const keep = db.settings; db = defaults(); db.settings = keep; save(); render(); toast('Données effacées', 'ok');
    }
  };
  $('#pwForm', v).addEventListener('submit', async e => {
    e.preventDefault();
    const p0 = $('#pw0', v).value, p1 = $('#pw1', v).value, p2 = $('#pw2', v).value, cred = getCred();
    if (p1.length < 10) return toast('10 caractères minimum', 'ko');
    if (p1 !== p2) return toast('Les deux mots de passe diffèrent', 'ko');
    if (CLOUD_ON) {
      try { await cloud.changePassword(p0, p1); e.target.reset(); toast('Mot de passe Firebase changé', 'ok'); }
      catch (x) { toast(x.code === 'auth/invalid-credential' || x.code === 'auth/wrong-password' ? 'Mot de passe actuel incorrect' : x.code === 'auth/weak-password' ? 'Mot de passe trop faible' : 'Changement impossible (' + (x.code || 'erreur') + ')', 'ko'); }
      return;
    }
    if (await hashCred('yan agency', p0, cred.salt, cred.iter) !== cred.hash) return toast('Mot de passe actuel incorrect', 'ko');
    const salt = 'ya-' + hex(crypto.getRandomValues(new Uint8Array(12)));
    const hash = await hashCred('yan agency', p1, salt, 150000);
    KEY = await dataKey(p1, salt);
    await save();
    localStorage.setItem(CRED_KEY, JSON.stringify({ salt, iter: 150000, hash }));
    await persistSession(!!localStorage.getItem(SES_KEY));
    e.target.reset(); toast('Mot de passe changé, données rechiffrées', 'ok');
  });
}
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function exportJson() { download(`yan-agency-console-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ app: 'ya-admin', exportedAt: new Date().toISOString(), data: db }, null, 2), 'application/json'); toast('Sauvegarde exportée', 'ok'); }
function exportCsv() {
  const m = ui.month, rows = [['Client', 'Offre', 'Type', 'Formule', `Montant (${SYM()})`, 'Mois', 'Statut', 'Payé le']];
  for (const c of db.clients) for (const it of duesFor(c, m)) { const p = db.pay[pk(it, m)]; rows.push([c.name, it.name, it.kind === 'software' ? 'Logiciel' : 'Prestation', MODE_LABEL[it.mode], String(Math.round(toDisp(it.price) * 100) / 100).replace('.', ','), m, p ? 'Payé' : 'Non payé', p ? new Date(p.d).toLocaleDateString('fr-FR') : '']); }
  download(`paiements-${m}.csv`, '﻿' + rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\r\n'), 'text/csv');
  toast('CSV exporté', 'ok');
}
function importJson(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const j = JSON.parse(r.result), d = j.data || j;
      if (!Array.isArray(d.clients) || !d.catalog) throw 0;
      if (!await confirmBox('Remplacer les données ?', `Le fichier contient ${d.clients.length} client(s). Les données actuelles de la console seront remplacées.`, 'Importer', false)) return;
      db = migrate(d); save(); render(); toast('Sauvegarde importée', 'ok');
    } catch (x) { toast('Fichier invalide', 'ko'); }
  };
  r.readAsText(f); e.target.value = '';
}

/* ================= Facture imprimable ================= */
function invoice(c, m) {
  const d = duesFor(c, m);
  if (!d.length) return toast(`Rien à facturer en ${mLong(m)}`, 'ko');
  const idx = db.clients.indexOf(c) + 1, num = `YA-${m.replace('-', '')}-${String(idx).padStart(3, '0')}`;
  const tot = sum(d, i => i.price), paid = d.every(it => isPaid(it, m));
  const logo = new URL('../assets/brand/ya-logo.svg', location.href).href;
  const w = window.open('', '_blank');
  if (!w) return toast('Autorisez les fenêtres pop-up pour la facture', 'ko');
  w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${num}</title><meta name="robots" content="noindex">
  <style>@page{margin:18mm}body{font:14px/1.5 'Space Grotesk',system-ui,sans-serif;color:#15120c;max-width:760px;margin:30px auto;padding:0 20px}
  header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #f2b632;padding-bottom:18px}header img{height:40px}
  h1{font-size:28px;margin:0;letter-spacing:-.02em}.muted{color:#6d737d}.grid{display:flex;justify-content:space-between;margin:28px 0;gap:30px}
  table{width:100%;border-collapse:collapse;margin-top:10px}th{text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6d737d;border-bottom:1px solid #ddd;padding:8px 6px}
  td{padding:12px 6px;border-bottom:1px solid #eee}td.r,th.r{text-align:right}.tot{display:flex;justify-content:flex-end;margin-top:18px}
  .tot div{background:#fbf5e6;border:1px solid #f2d58a;border-radius:14px;padding:14px 22px;text-align:right}.tot b{font-size:22px}
  .stamp{display:inline-block;padding:6px 14px;border-radius:999px;font-weight:600;font-size:12px;letter-spacing:.08em;text-transform:uppercase;${paid ? 'background:#dff7ea;color:#0d7a44' : 'background:#ffe4ea;color:#b4213e'}}
  footer{margin-top:40px;font-size:12px;color:#6d737d;border-top:1px solid #eee;padding-top:14px}.btn{position:fixed;top:16px;right:16px;padding:10px 18px;border-radius:999px;border:0;background:#f2b632;font-weight:600;cursor:pointer}@media print{.btn{display:none}}</style></head><body>
  <button class="btn" onclick="print()">Imprimer / PDF</button>
  <header><div><img src="${logo}" alt="YAN AGENCY"><div class="muted" style="margin-top:8px">Agence digitale · Nosy Be, Madagascar<br>yanagency-nosybe@proton.me · +261 32 19 266 59</div></div>
  <div style="text-align:right"><h1>Facture</h1><div class="muted">N° ${num}</div><div class="muted">Émise le ${new Date().toLocaleDateString('fr-FR')}</div><div style="margin-top:8px"><span class="stamp">${paid ? 'Payée' : 'À régler'}</span></div></div></header>
  <div class="grid"><div><div class="muted" style="font-size:12px;text-transform:uppercase;letter-spacing:.06em">Facturé à</div><b style="font-size:16px">${esc(c.name)}</b><br>${esc(c.company || '')}${c.company ? '<br>' : ''}${esc(c.city || '')}<br>${esc(c.phone || '')}${c.email ? '<br>' + esc(c.email) : ''}</div>
  <div style="text-align:right"><div class="muted" style="font-size:12px;text-transform:uppercase;letter-spacing:.06em">Période</div><b style="text-transform:capitalize">${esc(mLong(m))}</b></div></div>
  <table><thead><tr><th>Désignation</th><th>Formule</th><th class="r">Montant</th></tr></thead><tbody>
  ${d.map(it => `<tr><td>${esc(it.name)}</td><td class="muted">${MODE_LABEL[it.mode]}</td><td class="r">${ar(it.price)}</td></tr>`).join('')}</tbody></table>
  <div class="tot"><div><div class="muted">Total</div><b>${ar(tot)}</b></div></div>
  <footer>${CUR() === 'EUR' ? `Montants en euros, convertis au taux de 1 € = ${NF.format(RATE())} Ar (total : ${NF.format(Math.round(tot))} Ar).<br>` : ''}Paiement par Mobile Money (MVola, Orange Money, Airtel Money) ou virement. Merci pour votre confiance.</footer></body></html>`);
  w.document.close();
}

/* ================= Démo ================= */
async function loadDemo() {
  if (db.clients.length && !await confirmBox('Charger la démo ?', 'Des clients fictifs vont remplacer les données actuelles.', 'Charger', false)) return;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const now = NOW(), S = id => softById(id) || SOFT.find(s => s.id === id), V = id => servById(id) || SERV.find(s => s.id === id);
  const sw = (id, mode, ago, eng = 0, price) => { const o = S(id); return { id: uid(), kind: 'software', ref: id, name: o.name, mode, price: price ?? (mode === 'abonnement' ? o.sub : o.sale), start: addM(now, -ago), end: null, eng }; };
  const sv = (id, ago, eng = 0, price, mode) => { const o = V(id); return { id: uid(), kind: 'service', ref: id, name: o.name, cat: o.cat, mode: mode || o.mode, price: price ?? o.price, start: addM(now, -ago), end: null, eng }; };
  const C = (name, company, sector, phone, since, items, status = 'actif') => ({ id: uid(), name, company, sector, city: 'Nosy Be', phone, email: '', since: addM(now, -since), notes: '', status, created: Date.now(), items });
  const clients = [
    C('Villa Ravinala', 'Mme Rasoa', 'Hôtel', '032 00 000 01', 11, [sw('lemon', 'abonnement', 11, 12), sv('cm-croissance', 10, 12), sv('ota', 9), sv('site-hotel', 11)]),
    C('Le Comptoir d’Hell-Ville', 'M. Andry', 'Commerce', '032 00 000 02', 8, [sw('orbit', 'abonnement', 8, 12), sv('cm-presence', 6)]),
    C('Tsara Kite School', 'Tiana', 'Excursions / Tourisme', '032 00 000 03', 6, [sv('pack-pro', 6, 12), sv('ads', 4)]),
    C('Nosy Dive Center', 'Marc', 'Excursions / Tourisme', '032 00 000 04', 5, [sw('octo', 'abonnement', 5), { ...sw('octo', 'vente', 5, 0, 150000), name: 'Mise en service · Octo', setup: true }, sv('cm-intensif', 5)]),
    C('Résidence Ambatoloaka', 'Hery', 'Immobilier', '032 00 000 05', 4, [sw('tany3d', 'vente', 3, 0, 2000000), sv('site-vitrine', 4), sv('cm-presence', 3)]),
    C('Ylang Spa', 'Fanja', 'PME / Services', '032 00 000 06', 3, [sw('jarvis', 'abonnement', 3, 6), sv('emails', 2)]),
    C('Restaurant Le Lagon', 'Paolo', 'Restaurant', '032 00 000 07', 2, [sv('cm-croissance', 2), sv('intervention', 0, 0, 100000)]),
    C('Mada Excursions', 'Nirina', 'Excursions / Tourisme', '032 00 000 08', 0, [sv('site-boutique', -1), sv('cm-presence', -1)], 'prospect'),
  ];
  const pay = {};
  const lateFor = { 'Le Comptoir d’Hell-Ville': 2, 'Restaurant Le Lagon': 1 };
  for (const c of clients) {
    if (c.status === 'prospect') continue;
    for (const it of c.items) {
      const months = isRec(it) ? Array.from({ length: mDiff(it.start, now) + 1 }, (_, i) => addM(it.start, i)) : [it.start];
      for (const m of months) {
        if (m > now) continue;
        const back = mDiff(m, now);
        if (back < (lateFor[c.name] || 0)) continue;
        if (back === 0 && rnd() < .45) continue;
        pay[it.id + '|' + m] = { d: new Date(Math.min(Date.now(), mDate(m).getTime() + (3 + rnd() * 10) * 864e5)).toISOString() };
      }
    }
  }
  const keep = db.settings;
  db = defaults(); db.settings = keep; db.clients = clients; db.pay = pay;
  const ql = (ref, extra = {}) => { const l = catalogLine(ref); l.forEach(x => Object.assign(x, extra)); return l; };
  const y = today().slice(0, 4);
  db.quotes = [
    { id: uid(), num: `DV-${y}-001`, date: addDays(today(), -20), valid: 30, status: 'envoye', discount: 10, notes: QUOTE_NOTES, clientId: null, created: Date.now() - 3e6,
      prospect: { name: 'Lodge Ankarana', company: 'Mme Voahangy', sector: 'Hôtel', phone: '032 00 000 09', email: '', city: 'Nosy Be' }, lines: [...ql('service:site-hotel'), ...ql('service:cm-croissance'), ...ql('software:lemon')] },
    { id: uid(), num: `DV-${y}-002`, date: addDays(today(), -3), valid: 30, status: 'brouillon', discount: 0, notes: QUOTE_NOTES, clientId: clients[1].id, created: Date.now() - 2e6,
      prospect: {}, lines: [...ql('service:ads'), ...ql('service:emails')] },
    { id: uid(), num: `DV-${y}-003`, date: addDays(today(), -75), valid: 30, status: 'envoye', discount: 0, notes: QUOTE_NOTES, clientId: null, created: Date.now() - 1e6,
      prospect: { name: 'Ambanja Café', company: 'Rado', sector: 'Restaurant', phone: '', email: '', city: 'Ambanja' }, lines: [...ql('service:site-vitrine'), ...ql('service:intervention', { qty: 4 })] },
  ];
  const X = (label, cat, amount, freq, ago, clientIdx, offer, note = '') => ({ id: uid(), label, cat, amount, freq, start: addM(now, -ago), end: null, clientId: clientIdx == null ? null : clients[clientIdx].id, offer, note, created: Date.now() - ago * 1e5 });
  db.expenses = [
    X('Hébergement des sites', 'hosting', 60000, 'mensuel', 11, null, 'Site web'),
    X('Abonnements outils (Canva, Meta Business…)', 'tools', 90000, 'mensuel', 11, null, 'Community management'),
    X('Budget pub Facebook Tsara Kite', 'pub', 300000, 'mensuel', 4, 2, 'Pack'),
    X('API IA Jarvis', 'ia', 80000, 'mensuel', 3, 5, 'Jarvis'),
    X('Photographe shooting villa', 'freelance', 400000, 'ponctuel', 10, 0, 'Site web', 'Shooting 2 jours'),
    X('Déplacement Ambatoloaka', 'travel', 45000, 'ponctuel', 1, 4, ''),
  ];
  log('Données de démo chargées');
  save(); render(); toast('Démo chargée : 8 clients fictifs', 'ok');
}

/* ================= Palette de commandes ================= */
function palette() {
  if (layers.some(l => l.dataset.pal)) return;
  const ov = openLayer(`<div class="palette glass" role="dialog" aria-modal="true" aria-label="Recherche"><div class="palette-in">${ic('search')}<input id="palIn" placeholder="Client, page ou action…" autocomplete="off"><kbd>Échap</kbd></div><ul class="palette-l" id="palL"></ul></div>`, 'palette-wrap');
  ov.dataset.pal = 1;
  const acts = [
    { g: 'Actions', t: 'Nouveau client', i: 'plus', run: () => wizard() },
    { g: 'Actions', t: 'Nouveau devis', i: 'file', run: () => quoteForm() },
    { g: 'Actions', t: 'Ajouter un revenu (commission, formation…)', i: 'wallet', run: () => revenueForm() },
    { g: 'Actions', t: 'Nouvelle dépense', i: 'trendDown', run: () => expenseForm() },
    { g: 'Actions', t: 'Pointer les paiements du mois', i: 'calendar', run: () => { ui.month = NOW(); location.hash = '#/paiements'; } },
    { g: 'Actions', t: 'Exporter une sauvegarde', i: 'download', run: exportJson },
    { g: 'Actions', t: 'Changer de thème', i: 'moon', run: toggleTheme },
    { g: 'Actions', t: 'Verrouiller la console', i: 'lock', run: () => lock() },
    ...Object.entries(VIEWS).map(([k, x]) => ({ g: 'Pages', t: x.title, i: 'right', run: () => { location.hash = '#/' + k; } })),
  ];
  let sel = 0, cur = [];
  const draw = () => {
    const q = $('#palIn', ov).value.toLowerCase().trim();
    const cl = db.clients.filter(c => !q || (c.name + ' ' + (c.company || '') + ' ' + (c.sector || '')).toLowerCase().includes(q)).slice(0, 6).map(c => ({ g: 'Clients', t: c.name, sub: ar(clientMrr(c)) + '/mois', c, run: () => openClient(c.id) }));
    cur = [...cl, ...acts.filter(a => !q || a.t.toLowerCase().includes(q))];
    sel = Math.min(sel, Math.max(0, cur.length - 1));
    let g = '';
    $('#palL', ov).innerHTML = cur.map((x, i) => (x.g !== g ? `<li class="grp">${(g = x.g)}</li>` : '') + `<li data-i="${i}" class="${i === sel ? 'on' : ''}">${x.c ? avatar(x.c) : `<span class="kpi-ic">${ic(x.i)}</span>`}<span>${esc(x.t)}</span>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</li>`).join('') || '<li class="grp">Aucun résultat</li>';
  };
  const go = i => { const x = cur[i]; if (!x) return; closeLayer(ov).then(() => x.run()); };
  $('#palIn', ov).addEventListener('input', () => { sel = 0; draw(); });
  $('#palIn', ov).addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, cur.length); draw(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + cur.length) % Math.max(1, cur.length); draw(); }
    if (e.key === 'Enter') { e.preventDefault(); go(sel); }
  });
  $('#palL', ov).addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) go(+li.dataset.i); });
  draw();
}

/* ================= Thème ================= */
function syncThemeIcon() { const dark = document.documentElement.dataset.theme !== 'light'; $('#themeBtn').innerHTML = ic(dark ? 'sun' : 'moon'); $('#themeBtn').setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre'); }
function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('yan-theme-or', t); } catch (e) { }
  syncThemeIcon();
}

/* ================= Sélecteur d'applications (clic sur le logo) ================= */
// URLs à ajuster si une app change d'adresse.
const APPS = [
  { id: 'lemon', name: 'Lemon', desc: 'Gestion hôtelière', url: 'https://lemon-hotel.web.app', color: '#a8f800',
    mark: '<svg class="rail-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="mkLemon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cf02a"/><stop offset="1" stop-color="#f6ec2b"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#mkLemon)"/><path d="M12.5 7.5v13.2c0 2.2 1.3 3.8 3.6 3.8" fill="none" stroke="#1b2a06" stroke-width="3.4" stroke-linecap="round"/></svg>',
    logo: '<img class="app-logo-img on-dark" src="../assets/lemon.png" alt="Lemon"><img class="app-logo-img on-light" src="../assets/lemon-dark.png" alt="Lemon">' },
  { id: 'orbit', name: 'Orbit', desc: 'Caisse, stock et comptabilité', url: 'https://orbit-ia.cloud', color: '#70f868',
    mark: '<svg class="rail-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="mkOrbit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8f53a"/><stop offset=".35" stop-color="#6cf866"/><stop offset="1" stop-color="#90fca4"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#mkOrbit)"/><circle cx="16" cy="16" r="8.6" fill="none" stroke="#0d0d0d" stroke-width="1.6"/><circle cx="16" cy="16" r="2.6" fill="#0d0d0d"/><circle cx="22.4" cy="10.2" r="1.6" fill="#7cf870" stroke="#0d0d0d" stroke-width="1.1"/></svg>',
    logo: '<img class="app-logo-img on-dark" src="../assets/orbit.png" alt="Orbit"><img class="app-logo-img on-light" src="../assets/orbit-dark.png" alt="Orbit">' },
  { id: 'airbnb', name: 'Airbnb', desc: 'Espace hôte', url: 'https://www.airbnb.fr/hosting', color: '#ff385c', clear: true,
    mark: '<svg class="rail-mark" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#ff385c" stroke-width="2.6" stroke-linejoin="round"><path d="M16 3c-1.4 0-2.4.9-3.2 2.5L5.2 21.3c-.6 1.3-.8 2.2-.6 3.3.4 2.4 2.4 4.2 4.9 4.2 2.1 0 4.1-1.4 6.5-4 2.4 2.6 4.4 4 6.5 4 2.5 0 4.5-1.8 4.9-4.2.2-1.1 0-2-.6-3.3L19.2 5.5C18.4 3.9 17.4 3 16 3z"/><path d="M16 24.8c-2.4-3-3.8-5.4-3.8-7.4 0-2.1 1.6-3.5 3.8-3.5s3.8 1.4 3.8 3.5c0 2-1.4 4.4-3.8 7.4z"/></g></svg>',
    logo: '<svg class="app-mark" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#ff385c" stroke-width="2.6" stroke-linejoin="round"><path d="M16 3c-1.4 0-2.4.9-3.2 2.5L5.2 21.3c-.6 1.3-.8 2.2-.6 3.3.4 2.4 2.4 4.2 4.9 4.2 2.1 0 4.1-1.4 6.5-4 2.4 2.6 4.4 4 6.5 4 2.5 0 4.5-1.8 4.9-4.2.2-1.1 0-2-.6-3.3L19.2 5.5C18.4 3.9 17.4 3 16 3z"/><path d="M16 24.8c-2.4-3-3.8-5.4-3.8-7.4 0-2.1 1.6-3.5 3.8-3.5s3.8 1.4 3.8 3.5c0 2-1.4 4.4-3.8 7.4z"/></g></svg><span class="app-word" style="color:#ff385c">airbnb</span>' },
  { id: 'booking', name: 'Booking.com', desc: 'Extranet partenaire', url: 'https://admin.booking.com/', color: '#2a7de1', clear: true,
    mark: '<svg class="rail-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#003580"/><text x="7" y="23.5" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="19" fill="#fff">B</text><circle cx="23.2" cy="21.6" r="2.3" fill="#009fe3"/></svg>',
    logo: '<svg class="app-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#003580"/><text x="7" y="23.5" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="19" fill="#fff">B</text><circle cx="23.2" cy="21.6" r="2.3" fill="#009fe3"/></svg><span class="app-word"><b>Booking</b>.com</span>' },
];
function appSwitcher() {
  if (layers.some(l => l.classList.contains('apps-layer'))) return;
  const ov = openLayer(`<div class="modal sm glass apps-modal" role="dialog" aria-modal="true" aria-labelledby="appsTitle">
    <div class="modal-h"><span class="kpi-ic">${ic('grid')}</span><h2 id="appsTitle">Mes applications</h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="modal-b"><div class="apps-grid">
      ${APPS.map((a, i) => `<a class="app-tile${a.clear ? ' clear' : ''}" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" style="--app:${a.color};--i:${i}">
        <span class="app-logo">${a.logo}</span>
        <span class="app-meta"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>
        <span class="app-go">${ic('ext')}</span></a>`).join('')}
    </div></div></div>`, 'apps-layer');
  ov.addEventListener('click', e => {
    if (e.target.closest('[data-a="x"]')) closeLayer(ov);
    else if (e.target.closest('.app-tile')) setTimeout(() => closeLayer(ov), 120);
  });
}

/* ================= Barre droite rétractable : accès permanent aux apps ================= */
// Masquée par défaut : elle glisse depuis le bord droit quand la souris le
// touche, et se range quand la souris la quitte (sauf en mode Organiser).
// Ordre et liens ajoutés : mémorisés sur cet appareil (localStorage).
const RAIL_CFG = 'yan-rail-apps';
let railEdit = false, railDrag = null, railHideTimer = 0;
function railCfg() {
  try { const c = JSON.parse(localStorage.getItem(RAIL_CFG) || '{}'); return { order: Array.isArray(c.order) ? c.order : [], custom: Array.isArray(c.custom) ? c.custom : [] }; }
  catch (e) { return { order: [], custom: [] }; }
}
function saveRailCfg(c) { try { localStorage.setItem(RAIL_CFG, JSON.stringify(c)); } catch (e) { } }
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
function railApps() {
  const c = railCfg();
  const all = [...APPS, ...c.custom.map(x => ({ id: x.id, name: x.name, desc: hostOf(x.url), url: x.url, color: x.color || '#8a93a6', custom: true }))];
  const rank = id => { const i = c.order.indexOf(id); return i < 0 ? 1e6 + all.findIndex(a => a.id === id) : i; };
  return all.sort((a, b) => rank(a.id) - rank(b.id));
}
function customMark(a) {
  const h = hostOf(a.url), letter = esc((a.name || h || '?').trim().charAt(0).toUpperCase());
  return `<span class="rail-letter" style="--app:${a.color}">${letter}</span>`
    + (h ? `<img class="rail-fav" src="https://${esc(h)}/favicon.ico" alt="" referrerpolicy="no-referrer" loading="lazy">` : '');
}
function moveRailApp(id, toIndex) {
  const ids = railApps().map(a => a.id).filter(x => x !== id);
  ids.splice(Math.max(0, Math.min(toIndex, ids.length)), 0, id);
  const c = railCfg(); c.order = ids; saveRailCfg(c); renderRail();
}
function renderRail() {
  const apps = railApps();
  $('#rail').classList.toggle('editing', railEdit);
  $('#rail').innerHTML = `
    <div class="rail-toggle rail-head"><span>Applications</span></div>
    <nav class="rail-list" id="railList" aria-label="Applications">
      ${apps.map((a, i) => `<div class="rail-row" data-id="${esc(a.id)}" draggable="${railEdit}">
        <a class="rail-item" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" style="--app:${a.color}"
          title="${esc(a.name)} · ${esc(a.desc)}" aria-label="${esc(a.name)} (nouvel onglet)" ${railEdit ? 'tabindex="-1" aria-disabled="true" draggable="false"' : ''}>
          <span class="rail-ic">${a.custom ? customMark(a) : a.mark}</span>
          <span class="rail-txt"><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>
          <span class="rail-go">${ic('ext')}</span></a>
        ${railEdit ? `<span class="rail-tools">
          <span class="rail-grip" title="Glisser pour déplacer" aria-hidden="true">${ic('grip')}</span>
          <button type="button" class="rail-tool" data-mv="${i - 1}" aria-label="Monter ${esc(a.name)}" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button>
          <button type="button" class="rail-tool" data-mv="${i + 1}" aria-label="Descendre ${esc(a.name)}" ${i === apps.length - 1 ? 'disabled' : ''}>${ic('down')}</button>
          ${a.custom ? `<button type="button" class="rail-tool ko" data-del aria-label="Retirer ${esc(a.name)}">${ic('trash')}</button>` : ''}
        </span>` : ''}
      </div>`).join('')}
    </nav>
    <div class="rail-foot">
      ${railEdit
        ? `<button type="button" class="rail-btn" id="railAdd" title="Ajouter un lien">${ic('plus')}<span>Ajouter un lien</span></button>
           <button type="button" class="rail-btn gold" id="railDone" title="Terminer">${ic('check')}<span>Terminé</span></button>`
        : `<button type="button" class="rail-btn" id="railEditBtn" title="Organiser et ajouter des liens" aria-label="Organiser et ajouter des liens">${ic('edit')}<span>Organiser</span></button>`}
    </div>`;
  document.querySelectorAll('#rail img.rail-fav').forEach(img => {
    img.addEventListener('load', () => img.classList.add('ok'));
    img.addEventListener('error', () => img.classList.add('ko'));
  });
}
function addRailLink() {
  const ov = openLayer(`<form class="modal sm glass" novalidate>
    <div class="modal-h"><span class="kpi-ic">${ic('plus')}</span><h2>Ajouter un lien</h2><button type="button" class="icon-btn" data-a="x" aria-label="Fermer">${ic('x')}</button></div>
    <div class="modal-b">
      <label class="field"><span class="field-label">Lien de connexion *</span><input name="url" type="url" inputmode="url" required placeholder="https://www.expedia.fr/partner" autofocus></label>
      <label class="field"><span class="field-label">Nom (facultatif)</span><input name="name" maxlength="28" placeholder="Déduit du lien si vide"></label>
      <p class="login-error" data-err role="alert"></p>
    </div>
    <div class="modal-f"><button type="button" class="btn btn-ghost" data-a="x">Annuler</button><button class="btn btn-gold">${ic('check')}Ajouter</button></div></form>`);
  ov.addEventListener('click', e => { if (e.target.closest('[data-a="x"]')) closeLayer(ov); });
  ov.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    let url = ov.querySelector('[name=url]').value.trim();
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    const h = hostOf(url);
    if (!h || !h.includes('.')) { ov.querySelector('[data-err]').textContent = 'Saisissez une adresse valide, par ex. expedia.fr'; return; }
    const auto = h.split('.')[0], name = ov.querySelector('[name=name]').value.trim() || auto.charAt(0).toUpperCase() + auto.slice(1);
    const palette = ['#7c8cff', '#2fd47e', '#ff9a2e', '#ff5470', '#b28cff', '#1fb6c9', '#f2b632'];
    const c = railCfg();
    const id = 'c' + Date.now().toString(36);
    c.custom.push({ id, name, url, color: palette[c.custom.length % palette.length] });
    if (c.order.length) c.order.push(id);
    saveRailCfg(c); closeLayer(ov); renderRail(); toast(`« ${name} » ajouté à la barre`, 'ok');
  });
}
function showRail() { clearTimeout(railHideTimer); $('#rail').classList.add('show'); }
function hideRail(delay = 350) {
  clearTimeout(railHideTimer);
  railHideTimer = setTimeout(() => {
    const rail = $('#rail');
    // Reste ouverte en mode Organiser, pendant un glisser, ou pendant une navigation au clavier.
    if (railEdit || railDrag || rail.matches(':hover') || rail.querySelector(':focus-visible')) return;
    rail.classList.remove('show');
  }, delay);
}
function initRail() {
  const rail = $('#rail'), edge = $('#railEdge');
  const rows = () => rail.querySelectorAll('.rail-row');
  edge.addEventListener('mouseenter', showRail);
  rail.addEventListener('mouseenter', showRail);
  rail.addEventListener('mouseleave', () => hideRail());
  rail.addEventListener('focusin', showRail);
  rail.addEventListener('focusout', () => hideRail(150));
  rail.addEventListener('click', e => {
    if (e.target.closest('#railEditBtn')) { railEdit = true; return renderRail(); }
    if (e.target.closest('#railDone')) { railEdit = false; renderRail(); return hideRail(600); }
    if (e.target.closest('#railAdd')) return addRailLink();
    const row = e.target.closest('.rail-row');
    if (!row || !railEdit) return;
    if (e.target.closest('.rail-item')) { e.preventDefault(); return; }
    const mv = e.target.closest('[data-mv]');
    if (mv) return moveRailApp(row.dataset.id, +mv.dataset.mv);
    if (e.target.closest('[data-del]')) {
      const c = railCfg(), gone = c.custom.find(x => x.id === row.dataset.id);
      c.custom = c.custom.filter(x => x.id !== row.dataset.id); c.order = c.order.filter(x => x !== row.dataset.id);
      saveRailCfg(c); renderRail();
      if (gone) toast(`« ${gone.name} » retiré`, '', () => { const k = railCfg(); k.custom.push(gone); saveRailCfg(k); renderRail(); });
    }
  });
  // Glisser-déposer (mode Organiser).
  rail.addEventListener('dragstart', e => {
    const row = e.target.closest('.rail-row'); if (!railEdit || !row) return;
    railDrag = row.dataset.id; row.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', railDrag);
  });
  rail.addEventListener('dragover', e => {
    if (!railDrag) return; e.preventDefault();
    const row = e.target.closest('.rail-row');
    rows().forEach(r => r.classList.remove('drop-before', 'drop-after'));
    if (row && row.dataset.id !== railDrag) { const r = row.getBoundingClientRect(); row.classList.add(e.clientY < r.top + r.height / 2 ? 'drop-before' : 'drop-after'); }
  });
  rail.addEventListener('drop', e => {
    if (!railDrag) return; e.preventDefault();
    const row = e.target.closest('.rail-row'), id = railDrag; railDrag = null;
    if (!row || row.dataset.id === id) return renderRail();
    const ids = railApps().map(a => a.id).filter(x => x !== id);
    const r = row.getBoundingClientRect(), at = ids.indexOf(row.dataset.id) + (e.clientY < r.top + r.height / 2 ? 0 : 1);
    moveRailApp(id, at);
  });
  rail.addEventListener('dragend', () => { railDrag = null; rows().forEach(r => r.classList.remove('dragging', 'drop-before', 'drop-after')); });
  renderRail();
}

/* ================= Démarrage ================= */
initRail();
$('#brandBtn').addEventListener('click', appSwitcher);
$('#loginForm').addEventListener('submit', onLogin);
$('#passEye').addEventListener('click', () => { const i = $('#loginPass'); i.type = i.type === 'password' ? 'text' : 'password'; });
$('#themeBtn').addEventListener('click', toggleTheme);
$('#lockBtn').addEventListener('click', () => lock());
$('#addClientBtn').addEventListener('click', () => wizard());
$('#searchBtn').addEventListener('click', palette);
$('#revBtn').addEventListener('click', () => revenueForm());
$('#expBtn').addEventListener('click', () => expenseForm());
$('#curSeg').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) setCurrency(b.dataset.v); });
$('#menuBtn').addEventListener('click', () => $('#app').classList.toggle('menu-open'));
addEventListener('hashchange', () => { if (signedIn()) render(); });
addEventListener('keydown', e => {
  if (!signedIn()) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette(); }
  else if (e.key === 'Escape' && layers.length) closeLayer();
  else if (e.key === 'n' && !layers.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); wizard(); }
});
addEventListener('scroll', () => $('.top')?.classList.toggle('stuck', scrollY > 8), { passive: true });
addEventListener('resize', () => layoutSegs());
addEventListener('storage', e => { if (e.key === DB_KEY && KEY) loadDb(KEY).then(d => { db = d; render(); }).catch(() => { }); });

/* ================= Application installable (PWA) ================= */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => { }));
}
let installPrompt = null;
const installBtns = () => $$('[data-install]');
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  installBtns().forEach(b => { b.hidden = false; });
});
addEventListener('appinstalled', () => {
  installPrompt = null;
  installBtns().forEach(b => { b.hidden = true; });
  toast('Console installée sur cet appareil', 'ok');
});
installBtns().forEach(b => b.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice.catch(() => { });
  installPrompt = null;
  installBtns().forEach(x => { x.hidden = true; });
}));

(async () => {
  if (CLOUD_ON) {
    $('.login-foot').textContent = 'Connexion sécurisée Firebase · synchronisée';
    const fg = $('#forgotBtn'); fg.hidden = false;
    fg.addEventListener('click', async () => {
      const raw = $('#loginUser').value.trim(), email = raw.includes('@') ? raw : CFG.adminEmail;
      if (!email || !cloud) return ($('#loginError').textContent = 'Saisissez votre e-mail dans le champ Identifiant.');
      try { await cloud.resetPassword(email); $('#loginError').textContent = ''; toast('E-mail de réinitialisation envoyé', 'ok'); }
      catch (x) { $('#loginError').textContent = 'Envoi impossible (' + (x.code || 'erreur') + ').'; }
    });
    return cloudBoot();
  }
  if (window.crypto && crypto.subtle && await restoreSession()) enterApp();
  else showLogin();
})();
})();
