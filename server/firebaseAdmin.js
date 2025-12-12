const admin = require("firebase-admin");

let isFirebaseAvailable = false;

if (!admin.apps.length) {
  try {
    const creds = process.env.FIREBASE_CREDENTIALS
      ? JSON.parse(process.env.FIREBASE_CREDENTIALS)
      : null;

    if (creds) {
      admin.initializeApp({
        credential: admin.credential.cert(creds),
      });

      console.warn("Firebase credentials available. Running in standard mode (authentication enabled).");
      isFirebaseAvailable = true;
    } else {
      console.warn("Firebase credentials not available. Running in dev mode (authentication disabled).");
      isFirebaseAvailable = false;
    }
  } catch (err) {
    console.warn("Failed to initialize Firebase. Running in dev mode (authentication disabled).", err.message);
    isFirebaseAvailable = false;
  }
} else {
  // Firebase already initialized
  isFirebaseAvailable = true;
}

module.exports = admin;
module.exports.isFirebaseAvailable = isFirebaseAvailable;