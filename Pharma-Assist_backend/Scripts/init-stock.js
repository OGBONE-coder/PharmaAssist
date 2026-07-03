const { sequelize } = require('../database');
const models = require('../models');

async function init() {
  try {
    const pharmacie = await models.Pharmacie.findOne();
    if (!pharmacie) {
      console.log('❌ Aucune pharmacie trouvée. Exécutez d\'abord init-pharmacie.js');
      return;
    }
    const medicaments = await models.Medicament.findAll();
    if (medicaments.length === 0) {
      console.log('❌ Aucun médicament trouvé. Exécutez d\'abord init-medicaments.js');
      return;
    }

    for (const medicament of medicaments) {
      const existing = await models.Stock.findOne({
        where: { pharmacieId: pharmacie.id, medicamentId: medicament.id }
      });
      if (!existing) {
        await models.Stock.create({
          pharmacieId: pharmacie.id,
          medicamentId: medicament.id,
          quantite: 20,
          prix: 1500,
        });
        console.log(`✅ Stock ajouté pour ${medicament.nom}`);
      } else {
        console.log(`ℹ️ Stock déjà présent pour ${medicament.nom}`);
      }
    }
  } catch (error) {
    console.error('❌ Erreur :', error);
  } finally {
    await sequelize.close();
  }
}

init();