// Paste your Firebase web-app config here (see README.txt, "GUESTBOOK SETUP").
// While apiKey is empty the guestbook runs in DEMO mode: messages are only saved
// in the visitor's own browser, so other guests will NOT see them.
export const firebaseConfig = {
  apiKey: "AIzaSyBrx-9lKaU5U7fqV_fW9WzmxY0zSqKEtzs",
  authDomain: "weddin-invite.firebaseapp.com",
  projectId: "weddin-invite",
  appId: "1:606605728612:web:8692220e832ada7934b871"
};

// true  = messages appear on the wall immediately.
// false = messages wait until you set approved = true in the Firebase console.
export const AUTO_APPROVE = true;
