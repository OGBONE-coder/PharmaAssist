const { sequelize } = require('../database');
const { Medicament } = require('../models');

async function init() {
  try {
    const medicaments = [
      { nom: 'Doliprane 500mg', classeTherapeutique: 'Antalgique', description: 'Pour les douleurs et la fièvre', conseilsPrise: 'Prendre avec un grand verre d\'eau', estOtc: true },
      { nom: 'Advil 400mg', classeTherapeutique: 'Anti-inflammatoire', description: 'Pour les douleurs inflammatoires', conseilsPrise: 'À prendre pendant les repas', estOtc: true },
      { nom: 'Spasfon 80mg', classeTherapeutique: 'Antispasmodique', description: 'Pour les douleurs abdominales', conseilsPrise: 'À prendre dès les premiers signes', estOtc: true },
    ];
    await Medicament.bulkCreate(medicaments);
    console.log('Médicaments ajoutés');
  } catch (error) {
    console.error('Erreur :', error);
  } finally {
    await sequelize.close();
  }
}

init();