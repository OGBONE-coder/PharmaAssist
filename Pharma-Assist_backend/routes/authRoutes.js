const express = require('express');
const router = express.Router();
const { auth } = require('../firebase');
const { verifyToken, requireRole } = require('../middlewares/auth');

// Route pour créer un pharmacien admin (réservée au super admin)
router.post('/superadmin/create-pharmacy-admin', verifyToken, requireRole(['super_admin']), async (req, res) => {
  const { email, password, nom, prenom, pharmacieId } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }
  try {
    const user = await auth.createUser({ email, password, displayName: `${nom} ${prenom}` });
    await auth.setCustomUserClaims(user.uid, { role: 'pharmacy_admin', pharmacieId });
    res.status(201).json({ uid: user.uid, email });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

// Route pour créer un employé (réservée au pharmacien admin)
router.post('/pharmacy-admin/create-employee', verifyToken, requireRole(['pharmacy_admin']), async (req, res) => {
  const { email, password, nom, prenom } = req.body;
  const pharmacieId = req.user.pharmacieId;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }
  try {
    const user = await auth.createUser({ email, password, displayName: `${nom} ${prenom}` });
    await auth.setCustomUserClaims(user.uid, { role: 'employee', pharmacieId });
    res.status(201).json({ uid: user.uid, email });
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
});

// Route pour créer un assistant pharmacie (réservée au pharmacien admin)
router.post('/pharmacy-admin/create-assistant', verifyToken, requireRole(['pharmacy_admin']), async (req, res) => {
  const { email, password, nom, prenom } = req.body;
  const pharmacieId = req.user.pharmacieId;
  try {
    const user = await auth.createUser({ email, password, displayName: `${nom} ${prenom}` });
    await auth.setCustomUserClaims(user.uid, { role: 'pharmacy_assistant', pharmacieId });
    res.status(201).json({ uid: user.uid, email });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/auth/me - Récupérer les informations de l'utilisateur connecté
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await auth.getUser(req.user.uid);
    const claims = user.customClaims || {};
    res.json({
      uid: user.uid,
      email: user.email,
      role: claims.role || 'patient',
      pharmacieId: claims.pharmacieId || null,
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération des informations' });
  }
});

// Route de test protégée
router.get('/protected', verifyToken, (req, res) => {
  res.json({ message: `Bienvenue ${req.user.email}, rôle: ${req.user.role}` });
});

module.exports = router;
