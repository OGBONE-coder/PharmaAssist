const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const serviceAccount = require('./serviceAccountKey.json');

initializeApp({ credential: cert(serviceAccount) });
const auth = getAuth();

async function createSuperAdmin() {
  const email = 'superadmin@pharmaassist.com';
  const password = 'SuperSecurePassword123!';
  try {
    const user = await auth.createUser({ email, password });
    await auth.setCustomUserClaims(user.uid, { role: 'super_admin' });
    console.log(`Super Admin créé : ${user.uid}`);
  } catch (error) {
    console.error('Erreur :', error);
  }
}

createSuperAdmin();