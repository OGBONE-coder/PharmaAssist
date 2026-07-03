const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({ credential: cert(serviceAccount) });
const auth = getAuth();

async function getToken(uid) {
  const token = await auth.createCustomToken(uid);
  console.log('Token :', token);
}

// Remplacez par l'UID du super admin créé
getToken('bn5Q8A2hAWU7jU2kddLtZcLKDob2');