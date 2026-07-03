const express = require('express');
const router = express.Router();
const models = require('../models');
const { verifyToken, requireRole } = require('../middlewares/auth');

// Récupérer tous les stocks avec les infos des pharmacies et médicaments
router.get('/', async (req, res) => {
  try {
    const stocks = await models.Stock.findAll({
      include: [
        { 
          model: models.Pharmacie, 
          attributes: ['id', 'nom', 'adresse', 'telephone', 'latitude', 'longitude'] 
        },
        { 
          model: models.Medicament, 
          attributes: ['id', 'nom', 'description'] 
        }
      ]
    });
    res.json(stocks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la récupération des stocks' });
  }
});

// Vérifier le stock d'un médicament dans une pharmacie (publique)
router.get('/:pharmacieId/:medicamentId', async (req, res) => {
  try {
    const stock = await models.Stock.findOne({
      where: {
        pharmacieId: req.params.pharmacieId,
        medicamentId: req.params.medicamentId
      }
    });
    if (!stock) {
      return res.status(404).json({ error: 'Stock non trouvé' });
    }
    res.json(stock);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour le stock (protégé)
router.put('/:pharmacieId/:medicamentId', verifyToken, requireRole(['pharmacy_admin', 'pharmacy_assistant']), async (req, res) => {
  const { quantite, prix } = req.body;
  try {
    const stock = await models.Stock.findOne({
      where: {
        pharmacieId: req.params.pharmacieId,
        medicamentId: req.params.medicamentId
      }
    });
    if (!stock) {
      return res.status(404).json({ error: 'Stock non trouvé' });
    }
    if (req.user.pharmacieId !== req.params.pharmacieId) {
      return res.status(403).json({ error: 'Accès interdit à cette pharmacie' });
    }
    await stock.update({ quantite, prix, derniereMaj: new Date() });
    res.json(stock);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
