// exchange-token.js
// Ce script échange un custom token Firebase contre un ID token utilisable dans Postman

// Remplacer par votre custom token (copié depuis get-token.js)
const customToken = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJodHRwczovL2lkZW50aXR5dG9vbGtpdC5nb29nbGVhcGlzLmNvbS9nb29nbGUuaWRlbnRpdHkuaWRlbnRpdHl0b29sa2l0LnYxLklkZW50aXR5VG9vbGtpdCIsImlhdCI6MTc4MjA0NTgzMywiZXhwIjoxNzgyMDQ5NDMzLCJpc3MiOiJmaXJlYmFzZS1hZG1pbnNkay1mYnN2Y0BwaGFybWEtYXNzaXN0LWYxMmQ5LmlhbS5nc2VydmljZWFjY291bnQuY29tIiwic3ViIjoiZmlyZWJhc2UtYWRtaW5zZGstZmJzdmNAcGhhcm1hLWFzc2lzdC1mMTJkOS5pYW0uZ3NlcnZpY2VhY2NvdW50LmNvbSIsInVpZCI6ImJuNVE4QTJoQVdVN2pVMmtkZEx0WmNMS0RvYjIifQ.mT5TAT23COCI1SYT-XcNdY19IyDwZt3_4UBiXDxCXLKX7MXmqSNcS7F5qhR3RWPYYERwXpEn19ki2UlXX2lVeYZDk6DT_1PEEpBstwY9AEILMBYDzjLqtG7H_yvXE7ydiib2VGG0gdbSIUJ0bKUwlS7znOuz_hPVeLRz41f9f5WezW_l-2evqpq1L8rJqEaj3FtxMcfDdXiPMcJSeOFl7cjtfTzINmcqo-oKKVPzKjGXPVJhHsPXO5grys3lKVEOQ7G_hgO-_m6x6E2DF0VOz5qowg6-H3GEbmaC97C1GXNvTH2TyHivV988Ds1m9SyjFlnS8zBZZ3paNPZfIOCxfA';

// Remplacer par votre clé API publique (trouvable dans Firebase Console)
const apiKey = 'AIzaSyXXXXXXXXXXXXXX'; // <-- À remplacer par votre clé API

async function exchangeToken() {
  try {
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
      console.log('✅ ID Token (valable 1h) :', data.idToken);
      console.log('✅ Refresh Token :', data.refreshToken);
      console.log('✅ Expires In (s) :', data.expiresIn);
    } else {
      console.error('❌ Erreur :', data.error?.message || 'Erreur inconnue');
      console.error('Détails :', data);
    }
  } catch (error) {
    console.error('❌ Erreur réseau :', error);
  }
}

exchangeToken();
