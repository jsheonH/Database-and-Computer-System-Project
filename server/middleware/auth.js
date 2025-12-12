const admin = require("../firebaseAdmin");

async function requireAuth(req, res, next) {
  // Dev mode: skip authentication if Firebase is not available
  if (!admin.isFirebaseAvailable) {
    console.log("Dev mode: Authentication bypassed");
    return next();
  }

  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing token" });

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded; // has uid, email, claims
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

module.exports = { requireAuth };