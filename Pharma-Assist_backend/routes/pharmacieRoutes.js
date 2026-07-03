const express = require('express');
const router = express.Router();
const models = require('../models');

// Lister toutes les pharmacies (publique)
router.get('/', async (req, res) => {
  try {
    const pharmacies = await models.Pharmacie.findAll({
      include: [{ model: models.CreneauHoraire }]
    });
    res.json(pharmacies);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Détails d'une pharmacie
router.get('/:id', async (req, res) => {
  try {
    const pharmacie = await models.Pharmacie.findByPk(req.params.id, {
      include: [{ model: models.CreneauHoraire }]
    });
    if (!pharmacie) {
      return res.status(404).json({ error: 'Pharmacie non trouvée' });
    }
    res.json(pharmacie);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
