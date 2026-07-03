const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount)
});

const auth = getAuth();

async function getIDToken() {
  // Générer un custom token pour le super admin (ou un utilisateur existant)
  const uid = 'bn5Q8A2hAWU7jU2kddLtZcLKDob2'; // UID du super admin créé
  const customToken = await auth.createCustomToken(uid);

  // Utiliser la clé API de votre application Web Firebase
  const apiKey = 'AIzaSyCGgAAU8n5O-fdE5KaK2m3Y83EA4KXDzvk';
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: customToken,
      returnSecureToken: true
    })
  });

  const data = await response.json();
  if (data.idToken) {
    console.log('✅ ID Token :', data.idToken);
    console.log('✅ Refresh Token :', data.refreshToken);
  } else {
    console.error('❌ Erreur :', data.error?.message || 'Erreur inconnue');
  }
}

getIDToken();