const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { Op } = require('sequelize');
const { auth } = require('../firebase');
const { verifyToken, requireRole } = require('../middlewares/auth');
const models = require('../models');
const { sendInvitationEmail } = require('../services/emailService');
const dns = require('dns');
const { promisify } = require('util');
const resolveMx = promisify(dns.resolveMx);

// --- Vérification du domaine email ---
const isValidEmailDomain = async (email) => {
  try {
    const domain = email.split('@')[1];
    const mxRecords = await resolveMx(domain);
    return mxRecords && mxRecords.length > 0;
  } catch {
    return false;
  }
};

// --- 1. Créer une pharmacie avec invitation ---
router.post(
  '/create-pharmacy',
  verifyToken,
  requireRole(['super_admin']),
  async (req, res) => {
    const { nom, titre, description, imageUrl, adresse, telephone, latitude, longitude, emailAdmin } = req.body;

    // Validation
    if (!nom || !adresse || !telephone || !emailAdmin) {
      return res.status(400).json({ error: 'Nom, adresse, téléphone et email sont obligatoires' });
    }

    // Vérification du domaine email
    const emailValid = await isValidEmailDomain(emailAdmin);
    if (!emailValid) {
      return res.status(400).json({
        error: 'Le domaine de l\'email semble invalide. Vérifiez l\'adresse.',
      });
    }

    try {
      // Vérifier si l'email existe déjà dans Firebase
      try {
        await auth.getUserByEmail(emailAdmin);
        return res.status(400).json({ error: 'Cet email est déjà utilisé par un utilisateur' });
      } catch (error) {
        // L'email n'existe pas, on continue
      }

      // Vérifier si la pharmacie existe déjà
      const existing = await models.Pharmacie.findOne({
        where: { nom, adresse }
      });
      if (existing) {
        return res.status(400).json({ error: 'Une pharmacie avec ce nom et cette adresse existe déjà' });
      }

      // Créer la pharmacie (statut inactif par défaut)
      const pharmacie = await models.Pharmacie.create({
        nom,
        titre: titre || null,
        description: description || null,
        imageUrl: imageUrl || null,
        adresse,
        telephone,
        latitude: latitude || null,
        longitude: longitude || null,
        statut: 'inactif',
      });

      // Générer un token d'invitation
      const token = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      // Enregistrer l'invitation
      await models.Invitation.create({
        pharmacieId: pharmacie.id,
        email: emailAdmin,
        token,
        expiresAt,
        status: 'en_attente',
      });

      // Envoyer l'email d'invitation
      await sendInvitationEmail(emailAdmin, token, pharmacie.nom, pharmacie.id);

      res.status(201).json({
        success: true,
        message: 'Pharmacie créée avec succès. Une invitation a été envoyée par email.',
        pharmacie,
      });

    } catch (error) {
      console.error('Erreur création pharmacie :', error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// --- 2. Liste des invitations avec filtres ---
router.get(
  '/invitations',
  verifyToken,
  requireRole(['super_admin']),
  async (req, res) => {
    const { status } = req.query; // en_attente, confirmee, expiree
    const where = {};
    if (status) {
      where.status = status;
    }
    try {
      const invitations = await models.Invitation.findAll({
        where,
        include: [{ model: models.Pharmacie }],
        order: [['createdAt', 'DESC']],
      });
      res.json(invitations);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// --- 3. Renvoyer une invitation ---
router.post(
  '/resend-invitation',
  verifyToken,
  requireRole(['super_admin']),
  async (req, res) => {
    const { invitationId } = req.body;
    try {
      const invitation = await models.Invitation.findByPk(invitationId, {
        include: [{ model: models.Pharmacie }],
      });
      if (!invitation) {
        return res.status(404).json({ error: 'Invitation non trouvée' });
      }
      if (invitation.used) {
        return res.status(400).json({ error: 'Cette invitation a déjà été utilisée' });
      }

      // Générer un nouveau token et prolonger l'expiration
      const newToken = crypto.randomBytes(32).toString('hex');
      const newExpiresAt = new Date();
      newExpiresAt.setDate(newExpiresAt.getDate() + 7);

      await invitation.update({
        token: newToken,
        expiresAt: newExpiresAt,
        status: 'en_attente',
      });

      await sendInvitationEmail(invitation.email, newToken, invitation.Pharmacie.nom, invitation.Pharmacie.id);

      res.json({ success: true, message: 'Invitation renvoyée avec succès' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// --- 4. Supprimer une invitation (expirée) ---
router.delete(
  '/invitations/:id',
  verifyToken,
  requireRole(['super_admin']),
  async (req, res) => {
    const { id } = req.params;
    try {
      const invitation = await models.Invitation.findByPk(id);
      if (!invitation) {
        return res.status(404).json({ error: 'Invitation non trouvée' });
      }
      await invitation.destroy();
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// --- 5. Activer une pharmacie (lorsque l'invitation est confirmée) ---
router.post(
  '/activate-pharmacy/:pharmacieId',
  verifyToken,
  requireRole(['super_admin']),
  async (req, res) => {
    const { pharmacieId } = req.params;
    try {
      const pharmacie = await models.Pharmacie.findByPk(pharmacieId);
      if (!pharmacie) {
        return res.status(404).json({ error: 'Pharmacie non trouvée' });
      }
      await pharmacie.update({ statut: 'actif' });
      res.json({ success: true, message: 'Pharmacie activée avec succès' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  }
);

// --- 6. Vérifier un token d'invitation (pour le frontend) ---
router.post('/verify-invitation', async (req, res) => {
  const { token } = req.body;
  try {
    const invitation = await models.Invitation.findOne({
      where: {
        token,
        used: false,
        expiresAt: { [Op.gt]: new Date() },
      },
      include: [{ model: models.Pharmacie }],
    });
    if (!invitation) {
      return res.status(400).json({ error: 'Invitation invalide ou expirée' });
    }
    res.json({
      valid: true,
      email: invitation.email,
      pharmacieId: invitation.pharmacieId,
      pharmacieNom: invitation.Pharmacie?.nom || '',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// --- 7. Compléter l'inscription du pharmacien admin ---
router.post('/complete-registration', async (req, res) => {
  const { token, password, nom, prenom } = req.body;
  if (!token || !password || !nom || !prenom) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
  }
  try {
    // Vérifier l'invitation
    const invitation = await models.Invitation.findOne({
      where: {
        token,
        used: false,
        expiresAt: { [Op.gt]: new Date() },
      },
    });
    if (!invitation) {
      return res.status(400).json({ error: 'Invitation invalide ou expirée' });
    }

    // Créer le compte Firebase
    const user = await auth.createUser({
      email: invitation.email,
      password,
      displayName: `${nom} ${prenom}`,
    });

    // Attribuer le rôle pharmacy_admin
    await auth.setCustomUserClaims(user.uid, {
      role: 'pharmacy_admin',
      pharmacieId: invitation.pharmacieId,
    });

    // Marquer l'invitation comme utilisée et confirmée
    await invitation.update({
      used: true,
      status: 'confirmee',
    });

    // Activer automatiquement la pharmacie
    await models.Pharmacie.update(
      { statut: 'actif' },
      { where: { id: invitation.pharmacieId } }
    );

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès. Vous pouvez maintenant vous connecter.',
    });
  } catch (error) {
    console.error('Erreur inscription :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;