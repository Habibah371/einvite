// Paste your Firebase web-app config here (see README.txt, "GUESTBOOK SETUP").
// While apiKey is empty the guestbook runs in DEMO mode: messages are only saved
// in the visitor's own browser, so other guests will NOT see them.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};

// true  = messages appear on the wall immediately.
// false = messages wait until you set approved = true in the Firebase console.
export const AUTO_APPROVE = true;
