const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount)
});

const auth = getAuth();

async function getToken() {
  // Remplacez par l'UID du pharmacien admin créé
  const uid = '0q9mOotetRO4alNjAgDzP1p2Uft2';
  const customToken = await auth.createCustomToken(uid);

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
    console.log('✅ Token pharmacien admin :', data.idToken);
  } else {
    console.error('❌ Erreur :', data.error?.message);
  }
}

getToken();
