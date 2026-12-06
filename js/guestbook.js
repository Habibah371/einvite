import { firebaseConfig, AUTO_APPROVE } from './firebase-config.js';

const form = document.getElementById('guestbookForm');
const wall = document.getElementById('guestWall');
const countEl = document.getElementById('wallCount');
const moreBtn = document.getElementById('wallMore');
const statusEl = document.getElementById('guestbookStatus');
const submitBtn = document.getElementById('guestbookSubmit');
const PAGE = 12;
let shown = PAGE, items = [];
let db = null, fs = null;
const demo = !firebaseConfig.apiKey;

function ago(ms) {
  const s = Math.max(1, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
  return Math.floor(s / 86400) + ' day' + (s >= 172800 ? 's' : '') + ' ago';
}

function render() {
  wall.textContent = '';
  items.slice(0, shown).forEach(m => {
    const card = document.createElement('article'); card.className = 'wall-card';
    const top = document.createElement('div'); top.className = 'wall-top';
    const av = document.createElement('span'); av.className = 'wall-avatar'; av.textContent = (m.name.trim()[0] || '♡').toUpperCase();
    const who = document.createElement('div'); who.className = 'wall-who';
    const n = document.createElement('b'); n.textContent = m.name;
    const t = document.createElement('small'); t.textContent = ago(m.time);
    who.append(n, t); top.append(av, who);
    const stars = document.createElement('div'); stars.className = 'wall-stars'; stars.setAttribute('aria-hidden', 'true'); stars.textContent = '✦ ✦ ✦ ✦ ✦';
    const p = document.createElement('p'); p.textContent = m.message;
    card.append(top, stars, p); wall.append(card);
  });
  countEl.textContent = items.length
    ? `${items.length} ${items.length === 1 ? 'message' : 'messages'} of love so far`
    : 'Be the first to leave a message';
  if (demo) countEl.textContent += ' — TEST MODE: saved on this device only';
  moreBtn.hidden = items.length <= shown;
}
moreBtn.addEventListener('click', () => { shown += PAGE; render(); });

async function start() {
  if (demo) {
    console.warn('Guestbook is in DEMO mode (no Firebase config). Messages are stored only in this browser.');
    try { items = JSON.parse(localStorage.getItem('gb-demo') || '[]'); } catch (e) { items = []; }
    return render();
  }
  try {
    const V = '10.12.2';
    const app = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    db = fs.getFirestore(app.initializeApp(firebaseConfig));
    // Equality filter only (no orderBy) so Firestore needs no custom index; we sort in the browser.
    const q = fs.query(fs.collection(db, 'guestbook'), fs.where('approved', '==', true));
    fs.onSnapshot(q, snap => {
      items = snap.docs.map(d => { const v = d.data(); return { name: String(v.name || ''), message: String(v.message || ''), time: v.createdAt ? v.createdAt.toMillis() : Date.now() }; })
        .sort((a, b) => b.time - a.time);
      render();
    }, err => { console.error('Guestbook load failed:', err); countEl.textContent = 'Messages could not be loaded right now (' + (err.code || 'error') + ').'; });
  } catch (e) { console.error(e); countEl.textContent = 'Messages could not be loaded right now (' + (e.code || 'setup') + ').'; }
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (document.getElementById('guestbookWebsite').value) return;           // honeypot: bots only
  const name = document.getElementById('guestbookName').value.trim().slice(0, 60);
  const message = document.getElementById('guestbookMessage').value.trim().slice(0, 400);
  if (!name || !message) return;
  let last = 0; try { last = +localStorage.getItem('gb-last') || 0; } catch (err) {}
  if (Date.now() - last < 30000) { statusEl.textContent = 'Please wait a moment before sending another message.'; return; }
  submitBtn.disabled = true; statusEl.textContent = 'Posting…';
  try {
    if (demo) {
      items.unshift({ name, message, time: Date.now() });
      try { localStorage.setItem('gb-demo', JSON.stringify(items.slice(0, 100))); } catch (err) {}
      render();
    } else {
      await fs.addDoc(fs.collection(db, 'guestbook'), { name, message, approved: AUTO_APPROVE, createdAt: fs.serverTimestamp() });
    }
    try { localStorage.setItem('gb-last', String(Date.now())); } catch (err) {}
    form.reset();
    statusEl.textContent = (demo || AUTO_APPROVE)
      ? 'Thank you! Your message has been added to the wall. Jazakumullahu khayran.'
      : 'Thank you! Your message will appear once the family has approved it. Jazakumullahu khayran.';
  } catch (err) {
    console.error('Guestbook save failed:', err); statusEl.textContent = 'Sorry, your message could not be sent (' + (err.code || 'error') + '). Please try again.';
  }
  submitBtn.disabled = false;
});

start();
setInterval(() => { if (items.length) render(); }, 60000);