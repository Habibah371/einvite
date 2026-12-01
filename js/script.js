/* =========================================================
   MURSHID & FAIZA — script.js
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. AOS INIT
  --------------------------------------------------------- */
  if (window.AOS) {
    AOS.init({
      duration: 900,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: reduceMotion
    });
  }

  /* ---------------------------------------------------------
     2. FULL-SCREEN INVITATION — TAP THE RIBBON TO OPEN
  --------------------------------------------------------- */
  const introScreen = document.getElementById('introScreen');
  const envelope = document.getElementById('envelope');
  if (introScreen && envelope) {
    document.body.classList.add('no-scroll');
    introScreen.classList.add('show');
    introScreen.setAttribute('aria-hidden', 'false');
    envelope.setAttribute('role', 'button');
    envelope.setAttribute('tabindex', '0');
    envelope.setAttribute('aria-label', 'Open the wedding invitation');

    let invitationOpened = false;
    const openInvitation = (fromGuest) => {
      if (invitationOpened) return;
      invitationOpened = true;
      // Browsers only allow sound after a real tap/keypress, so music starts here for guests who tap,
      // and not when the envelope opens by itself.
      if (fromGuest === true) {
        const mt = document.getElementById('musicToggle'), bm = document.getElementById('bgMusic');
        if (mt && bm && bm.paused) { bm.volume = 0.6; mt.click(); }
      }
      envelope.classList.add('opening');
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.setTimeout(() => envelope.classList.add('card-out'), reduceMotion ? 80 : 1250);
      window.setTimeout(() => introScreen.classList.add('fade-out'), reduceMotion ? 180 : 2050);
      window.setTimeout(() => {
        introScreen.classList.remove('show', 'fade-out');
        introScreen.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
        startTypingWelcome();
        if (window.AOS) AOS.refresh();
      }, reduceMotion ? 300 : 2750);
    };
    envelope.addEventListener('click', () => openInvitation(true));
    // If nobody taps, it opens by itself after 6s (without music, because browsers block sound until a tap).
    window.setTimeout(() => openInvitation(false), 6000);
    envelope.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openInvitation(true);
      }
    });
  } else {
    document.body.classList.remove('no-scroll');
    startTypingWelcome();
  }

  /* ---------------------------------------------------------
     3. COUNTDOWN TIMER (to Henna Party — first celebration)
  --------------------------------------------------------- */
  const target = new Date('2026-12-10T10:00:00');
  function updateCountdown() {
    const now = new Date();
    let diff = target - now;
    if (diff < 0) diff = 0;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v).padStart(2, '0'); };
    set('cdDays', days); set('cdHours', hours); set('cdMins', mins); set('cdSecs', secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------
     4. TYPING EFFECT — Welcome message
  --------------------------------------------------------- */
  const welcomeText = "To our beloved family and friends — your presence has shaped our journey, and we would be honoured to have you share in this new chapter with us.";
  let typingStarted = false;
  function startTypingWelcome() {
    if (typingStarted) return;
    typingStarted = true;
    const target = document.getElementById('welcomeTyped');
    if (!target) return;
    if (reduceMotion) { target.textContent = welcomeText; return; }
    let i = 0;
    function type() {
      if (i <= welcomeText.length) {
        target.textContent = welcomeText.slice(0, i);
        i++;
        setTimeout(type, 22);
      }
    }
    type();
  }
  // Fallback: also trigger typing if welcome section scrolls into view
  const welcomeSection = document.querySelector('.welcome');
  if (welcomeSection) {
    const wIo = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { startTypingWelcome(); wIo.disconnect(); } });
    }, { threshold: 0.4 });
    wIo.observe(welcomeSection);
  }

  /* ---------------------------------------------------------
     5. STICKY NAV + SCROLL PROGRESS + BACK TO TOP
  --------------------------------------------------------- */
  const navbar = document.getElementById('mainNav');
  const backToTop = document.getElementById('backToTop');
  const scrollProgress = document.getElementById('scrollProgress');

  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 60);
    if (backToTop) backToTop.classList.toggle('show', y > 700);
    if (scrollProgress) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // collapse mobile nav on link click
  document.querySelectorAll('#mainNav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const nav = document.getElementById('navCollapse');
      if (nav && nav.classList.contains('show') && window.bootstrap) {
        new bootstrap.Collapse(nav).hide();
      }
    });
  });

  /* ---------------------------------------------------------
     6. BACKGROUND MUSIC TOGGLE
  --------------------------------------------------------- */
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');
  if (musicToggle && bgMusic) {
    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        bgMusic.play().then(() => {
          musicToggle.classList.add('playing');
          musicToggle.querySelector('i').className = 'fa-solid fa-compact-disc';
        }).catch(() => {
          // No audio file has been added yet — silently ignore.
          musicToggle.classList.toggle('playing');
        });
      } else {
        bgMusic.pause();
        musicToggle.classList.remove('playing');
      }
    });
  }

  /* ---------------------------------------------------------
     7. GALLERY MODAL
  --------------------------------------------------------- */
  const galleryModalEl = document.getElementById('galleryModal');
  const galleryModalImg = document.getElementById('galleryModalImg');
  if (galleryModalEl && window.bootstrap) {
    const modal = new bootstrap.Modal(galleryModalEl);
    document.querySelectorAll('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        const label = item.dataset.label || '';
        const bg = item.querySelector('.ph') ? getComputedStyle(item.querySelector('.ph')).backgroundImage : '';
        galleryModalImg.style.background = item.querySelector('.ph').style.background;
        galleryModalImg.textContent = label;
        modal.show();
      });
    });
  }

  /* ---------------------------------------------------------
     8. RSVP — explicit accept/decline WhatsApp actions
  --------------------------------------------------------- */
  const rsvpForm = document.getElementById('rsvpForm');
  const organiserWhatsApp = '2348126955371'; // Confirm this number before publishing.
  function openWhatsAppMessage(message) {
    const url = `https://wa.me/${organiserWhatsApp}?text=${encodeURIComponent(message)}`;
    // Called directly from the guest's button click so popup blockers are less likely to interfere.
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  function sendRsvp(response) {
    if (!rsvpForm) return;
    const nameInput = document.getElementById('rsvpName');
    const phoneInput = document.getElementById('rsvpPhone');
    const guestsInput = document.getElementById('rsvpGuests');
    if (!nameInput.value.trim() || !phoneInput.value.trim() || !guestsInput.checkValidity()) {
      rsvpForm.classList.add('was-validated');
      rsvpForm.reportValidity();
      return;
    }
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const guests = guestsInput.value;
    const events = Array.from(document.querySelectorAll('input[name="rsvpEvent"]:checked')).map(cb => cb.value);
    const text = [
      'Assalamu alaikum! Wedding RSVP — Murshid & Faizah',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Response: ${response}`,
      `Number of guests: ${guests}`,
      `Celebrations: ${events.length ? events.join(', ') : 'Not specified'}`
    ].join('\n');
    openWhatsAppMessage(text);
  }
  const acceptRsvpBtn = document.getElementById('acceptRsvpBtn');
  const declineRsvpBtn = document.getElementById('declineRsvpBtn');
  if (acceptRsvpBtn) acceptRsvpBtn.addEventListener('click', () => sendRsvp('Joyfully Accepts'));
  if (declineRsvpBtn) declineRsvpBtn.addEventListener('click', () => sendRsvp('Regretfully Declines'));

  /* Couple quiz — local score only; no guest answers are collected. */
  const coupleQuizForm = document.getElementById('coupleQuizForm');
  if (coupleQuizForm) {
    const correctAnswers = { q1: 'a', q2: 'b', q3: 'c', q4: 'c', q5: 'b' };
    coupleQuizForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!coupleQuizForm.reportValidity()) return;
      const data = new FormData(coupleQuizForm);
      const score = Object.entries(correctAnswers).reduce((total, [key, answer]) => total + (data.get(key) === answer ? 1 : 0), 0);
      const result = document.getElementById('quizResult');
      const message = score === 5 ? 'Perfect score! You know this couple so well. 🥳' : score >= 3 ? 'Lovely effort! You know a thing or two about the couple. ✨' : 'A sweet try! Explore the invitation and give it another go. 💛';
      result.innerHTML = `<strong>${score} / 5</strong><span>${message}</span><button type="button" id="retryCoupleQuiz">Try again</button>`;
      result.hidden = false;
      document.getElementById('retryCoupleQuiz').addEventListener('click', () => { coupleQuizForm.reset(); result.hidden = true; });
      result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* Secret dua gifts */
  let currentDua = '';
  const duaReveal = document.getElementById('duaReveal');
  document.querySelectorAll('.dua-gift').forEach((gift) => {
    gift.addEventListener('click', () => {
      document.querySelectorAll('.dua-gift').forEach(g => g.classList.remove('opened'));
      gift.classList.add('opened');
      currentDua = gift.dataset.dua || '';
      document.getElementById('duaText').textContent = currentDua;
      duaReveal.hidden = false;
      duaReveal.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest'});
    });
  });
  /* Share the dua as a designed image card (native share sheet on phones, download elsewhere) */
  function wrapText(ctx, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    words.forEach(w => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); return lines;
  }
  async function makeDuaCard(text) {
    try { await Promise.all([document.fonts.load('italic 52px "Playfair Display"'), document.fonts.load('600 90px "Playfair Display"')]); } catch (e) {}
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#68283F'); g.addColorStop(1, '#421B2B');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#D8C28E'; ctx.lineWidth = 3; ctx.strokeRect(50, 50, W - 100, H - 100);
    ctx.lineWidth = 1; ctx.strokeRect(68, 68, W - 136, H - 136);
    ctx.textAlign = 'center'; ctx.fillStyle = '#D8C28E';
    ctx.font = '600 110px "Playfair Display", serif'; ctx.fillText('M & F', W / 2, 270);
    ctx.font = '500 26px Poppins, sans-serif'; ctx.fillText('A  D U A  F O R  Y O U', W / 2, 340);
    ctx.fillStyle = '#FFFAF0'; ctx.font = 'italic 54px "Playfair Display", serif';
    const lines = wrapText(ctx, text, W - 260); const lh = 82;
    let y = 640 - (lines.length * lh) / 2;
    lines.forEach(l => { ctx.fillText(l, W / 2, y); y += lh; });
    ctx.fillStyle = '#D8C28E'; ctx.font = '500 28px Poppins, sans-serif';
    ctx.fillText('MURSHID & FAIZAH', W / 2, H - 200);
    ctx.font = 'italic 34px "Playfair Display", serif'; ctx.fillText('10 – 12 December 2026 · Kaduna', W / 2, H - 150);
    return new Promise(res => c.toBlob(res, 'image/png'));
  }
  const shareDua = document.getElementById('shareDua');
  if (shareDua) shareDua.addEventListener('click', async () => {
    if (!currentDua) return;
    const label = shareDua.textContent; shareDua.textContent = 'Preparing your card…';
    try {
      const blob = await makeDuaCard(currentDua);
      const file = new File([blob], 'dua-murshid-faizah.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'A dua from Murshid & Faizah', text: "A little dua from Murshid & Faizah's wedding invitation" });
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dua-murshid-faizah.png';
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
    } catch (e) { /* share sheet dismissed */ }
    shareDua.textContent = label;
  });

  /* Add to calendar (.ics, all-day because times are still to be announced) + copy address */
  document.querySelectorAll('[data-cal-title]').forEach(btn => btn.addEventListener('click', () => {
    const d = btn.dataset.calDate.replace(/-/g, '');
    const next = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8) + 1));
    const end = next.toISOString().slice(0, 10).replace(/-/g, '');
    const esc = t => t.replace(/&amp;/g, '&').replace(/[,;]/g, m => '\\' + m);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Murshid and Faizah//EN', 'BEGIN:VEVENT',
      `UID:${d}-${Math.random().toString(36).slice(2)}@murshid-faizah`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${esc(btn.dataset.calTitle)}`,
      btn.dataset.calLoc ? `LOCATION:${esc(btn.dataset.calLoc)}` : '', 'DESCRIPTION:Time to be announced.', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'murshid-faizah-' + d + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }));
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const orig = btn.innerHTML;
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied ✓'; }
    catch (e) { window.prompt('Copy the address:', btn.dataset.copy); }
    setTimeout(() => { btn.innerHTML = orig; }, 1600);
  }));

  /* Tap-to-reveal blessing card */
  const scratchCard = document.getElementById('scratchCard');
  if (scratchCard) scratchCard.addEventListener('click', () => scratchCard.classList.add('revealed'));

  /* Find the three hidden M&F marks */
  const foundMarks = new Set();
  const huntToast = document.getElementById('huntToast');
  const huntComplete = document.getElementById('huntComplete');
  document.querySelectorAll('.monogram-hunt').forEach((mark, index) => {
    mark.addEventListener('click', () => {
      if (foundMarks.has(index)) return;
      foundMarks.add(index);
      mark.classList.add('found');
      if (huntToast) {
        huntToast.textContent = `You found a hidden M&F mark! ${foundMarks.size} of 3`;
        huntToast.classList.add('show');
        setTimeout(() => huntToast.classList.remove('show'), 1800);
      }
      if (foundMarks.size === 3 && huntComplete) huntComplete.hidden = false;
    });
  });
  const closeHunt = document.getElementById('closeHunt');
  if (closeHunt) closeHunt.addEventListener('click', () => { huntComplete.hidden = true; });

  /* ---------------------------------------------------------
     9. ADMIN — VIEW RSVPS (footer)
  --------------------------------------------------------- */
  const adminToggle = document.getElementById('adminToggle');
  const adminPanel = document.getElementById('adminPanel');
  const adminList = document.getElementById('adminList');
  let loaded = false;
  if (adminToggle) {
    adminToggle.addEventListener('click', async () => {
      adminPanel.classList.toggle('open');
      if (adminPanel.classList.contains('open') && !loaded) {
        loaded = true;
        try {
          if (!window.storage) { adminList.textContent = 'RSVPs are sent directly to WhatsApp. They are not stored in this website admin panel.'; return; }
          const listResult = await window.storage.list('rsvp:', true);
          const keys = (listResult && listResult.keys) ? listResult.keys : [];
          if (keys.length === 0) { adminList.textContent = 'No responses yet.'; return; }
          const entries = [];
          for (const k of keys) {
            try { const r = await window.storage.get(k, true); if (r) entries.push(JSON.parse(r.value)); } catch (e) {}
          }
          entries.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
          adminList.innerHTML = entries.map(en => `
            <div class="admin-row">
              <div class="n">${en.name} · ${en.guests} guest(s) · ${en.attending}</div>
              <div class="m">${(en.events || []).join(', ')}</div>
              ${en.message ? `<div class="m">"${en.message}"</div>` : ''}
            </div>
          `).join('');
        } catch (err) {
          adminList.textContent = "Couldn't load responses.";
        }
      }
    });
  }

  /* ---------------------------------------------------------
     10. FLOATING SPARKLES + PETALS (ambient, continuous)
  --------------------------------------------------------- */
  const sparkleLayer = document.getElementById('sparkleLayer');
  const petalLayer = document.getElementById('petalLayer');

  function spawnSparkle() {
    if (reduceMotion || !sparkleLayer) return;
    const el = document.createElement('div');
    el.className = 'sparkle';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.bottom = '-10px';
    const dur = 4 + Math.random() * 5;
    el.style.animationDuration = dur + 's';
    el.style.setProperty('--sx', (Math.random() * 50 - 25) + 'px');
    sparkleLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 100);
  }

  function spawnPetal() {
    if (reduceMotion || !petalLayer) return;
    const el = document.createElement('div');
    el.className = 'petal';
    el.style.left = Math.random() * 100 + 'vw';
    const dur = 8 + Math.random() * 7;
    el.style.animationDuration = dur + 's';
    el.style.setProperty('--px', (Math.random() * 140 - 70) + 'px');
    el.style.setProperty('--pr', (Math.random() * 500 + 200) + 'deg');
    const hue = Math.random() > 0.5 ? '#D89AA3' : '#C9A66B';
    el.style.background = hue;
    petalLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 100);
  }

  if (!reduceMotion) {
    setInterval(spawnSparkle, 500);
    setInterval(spawnPetal, 1400);
  }

});
