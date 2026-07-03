const express = require('express');
const router = express.Router();
const models = require('../models');

// Lister tous les médicaments (publique)
router.get('/', async (req, res) => {
  try {
    const medicaments = await models.Medicament.findAll();
    res.json(medicaments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Détails d'un médicament
router.get('/:id', async (req, res) => {
  try {
    const medicament = await models.Medicament.findByPk(req.params.id);
    if (!medicament) {
      return res.status(404).json({ error: 'Médicament non trouvé' });
    }
    res.json(medicament);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
