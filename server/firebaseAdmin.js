const admin = require("firebase-admin");

if (!admin.apps.length) {
  const creds = process.env.FIREBASE_CREDENTIALS
    ? JSON.parse(process.env.FIREBASE_CREDENTIALS)
    : null; // or read from a file path env if you prefer

  admin.initializeApp({
    credential: creds
      ? admin.credential.cert(creds)
      : admin.credential.applicationDefault(),
  });
}

module.exports = admin;