MURSHID & FAIZAH WEDDING WEBSITE — CINEMATIC REVISION

Open wedding-site/index.html using VS Code Live Server.

WHAT CHANGED IN THIS REVISION
- Removed the loading splash screen completely.
- Removed the dove intro and all tap-to-open controls.
- The full-screen wine envelope with antique-gold ribbon now appears immediately and opens automatically. The ribbon loosens first, then the invitation card rises and the website is revealed.
- Added a full-screen editorial letter-card treatment and more cinematic scroll/hover reveals through the invitation.
- Reworked the couple quiz around the journey details already written in the Our Story section.
- Updated dress codes: Henna Party — dress as you wish; Soirée — strictly violet purple; Nikkah & Traditional Wedding — Aso ebi.
- Removed the Message for the Couple field from RSVP because the separate Guestbook already handles messages and duas.
- RSVP still opens WhatsApp with the guest's response pre-filled; the guest must press Send in WhatsApp.

IMPORTANT BEFORE PUBLISHING
1. Confirm the WhatsApp contact in js/script.js. Current value is 0812 695 5371 (international format 2348126955371), taken from the supplied website.
2. Confirm event timings and the Aso ebi arrangements/details.
3. The Soirée venue remains private. Do not add its address to public website text.
4. Add a licensed nasheed at music/nasheed.mp3 if you want background music. Browsers generally block sound autoplay until a visitor interacts with the page, so the music toggle remains available.
5. RSVP and guestbook messages are WhatsApp handoffs, not stored in a website database.
6. Test venue map links, contact details, the full-screen opening, mobile layout and RSVP on a phone before publishing.

Existing guest experiences retained: secret dua gifts, scratch-to-reveal blessing, hidden M&F monogram hunt, guestbook, RSVP and couple quiz.


==================== FINAL ROUND ADDITIONS ====================
- Soirée "Request venue details" opens WhatsApp with a guest-verification message.
- Soirée removed from the RSVP checkboxes.
- Each event card has "Add to calendar" (all-day .ics; update when times are announced) and, where public, "Copy address".
- Dua gifts: "Share this dua as a card" makes a designed image (phone share sheet, or downloads on desktop).
- Guestbook is now a public wall of messages, shown like reviews.
- Opening: wine envelope with antique-gold ribbon, bow moved below the names, opens when tapped (music starts on that tap) or by itself after 6s without music.

GUESTBOOK SETUP (needed so messages are saved for everyone — about 10 minutes, free tier)
A website made of plain files cannot store messages by itself, so the wall uses Firebase Firestore.
1. Go to console.firebase.google.com > Add project (no Analytics needed).
2. Build > Firestore Database > Create database (production mode, pick a region).
3. Project settings (gear) > Your apps > Web (</>) > register app. Copy the firebaseConfig values
   into js/firebase-config.js (apiKey, authDomain, projectId, appId).
4. Firestore > Rules > replace with the text below and Publish:

rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /guestbook/{id} {
      allow read: if resource.data.approved == true;
      allow create: if request.resource.data.keys().hasOnly(['name','message','approved','createdAt'])
        && request.resource.data.name is string && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 60
        && request.resource.data.message is string && request.resource.data.message.size() > 0 && request.resource.data.message.size() <= 400
        && request.resource.data.approved is bool
        && request.resource.data.createdAt == request.time;
      allow update, delete: if false;
    }
  }
}

5. Test: open the site, post a message, then refresh on another phone. It should appear there too.
6. To remove an unwanted message: Firestore console > guestbook > delete the document (or set approved = false).
7. Want to approve messages first? Set AUTO_APPROVE = false in js/firebase-config.js, then set approved = true on each
   message you want shown. (Note: the rules above let guests post approved:true; for strict moderation also change the rule to
   "&& request.resource.data.approved == false".)
8. Until step 3 is done, the site runs in DEMO mode: messages show only in the visitor's own browser.
The site must be served over http(s) (Live Server or your host), not opened by double-clicking the file, because the guestbook uses JS modules.
