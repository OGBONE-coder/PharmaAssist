const { sequelize } = require('../database');
const { Medicament, Interaction } = require('../models');

async function init() {
  try {
    const [doliprane, advil] = await Medicament.findAll({
      where: { nom: ['Doliprane 500mg', 'Advil 400mg'] }
    });
    if (!doliprane || !advil) {
      console.log('Médicaments non trouvés');
      return;
    }
    await Interaction.create({
      medicament1Id: doliprane.id,
      medicament2Id: advil.id,
      niveau: 'modéré',
      description: 'Risque hémorragique majoré. Surveillance recommandée.'
    });
    console.log('Interaction ajoutée');
  } catch (error) {
    console.error('Erreur :', error);
  } finally {
    await sequelize.close();
  }
}

init();