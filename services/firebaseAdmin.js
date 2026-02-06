import admin from "firebase-admin";

console.log("\n=== FirebaseAdmin.js Initialization ===");
console.log("All env vars with FIREBASE:", Object.keys(process.env).filter(k => k.includes('FIREBASE')));

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

console.log("  projectId:", projectId ? `✓ (${projectId.substring(0, 20)}...)` : "✗ MISSING");
console.log("  clientEmail:", clientEmail ? `✓ (${clientEmail.substring(0, 30)}...)` : "✗ MISSING");
console.log("  privateKey:", privateKey ? `✓ (${privateKey.length} chars)` : "✗ MISSING");

if (projectId && clientEmail && privateKey) {
  try {
    const formattedPrivateKey = privateKey.replace(/\\n/g, "\n");
    console.log("  Formatted private key length:", formattedPrivateKey.length);

    const serviceAccount = {
      projectId,
      clientEmail,
      privateKey: formattedPrivateKey,
    };

    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      console.log("✓ Firebase Admin SDK initialized successfully");
    } else {
      console.log("✓ Firebase Admin SDK already initialized");
    }
  } catch (error) {
    console.error("❌ Firebase initialization error:", error.message);
    console.warn("⚠ Continuing without Firebase - authentication will not work");
  }
} else {
  console.warn("⚠ Firebase credentials not configured - skipping initialization");
  console.warn("⚠ Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env");
  console.warn("⚠ Authentication will not work without Firebase");
}

export default admin;


