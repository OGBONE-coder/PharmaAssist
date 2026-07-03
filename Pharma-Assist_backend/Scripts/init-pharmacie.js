const { sequelize } = require('../database');
const { Pharmacie, CreneauHoraire } = require('../models');

async function init() {
  try {
    // Créer une pharmacie
    const pharmacie = await Pharmacie.create({
      nom: 'Pharmacie Centrale de Lomé',
      adresse: '123 Avenue de la Libération, Lomé, Togo',
      telephone: '+228 12345678',
      latitude: 6.1319,
      longitude: 1.2228,
    });
    console.log('Pharmacie créée :', pharmacie.toJSON());

    // Ajouter des créneaux horaires par défaut
    const horaires = [
      { jourSemaine: 1, heureDebut: '08:00', heureFin: '12:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 1, heureDebut: '14:00', heureFin: '18:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 2, heureDebut: '08:00', heureFin: '12:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 2, heureDebut: '14:00', heureFin: '18:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 3, heureDebut: '08:00', heureFin: '12:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 3, heureDebut: '14:00', heureFin: '18:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 4, heureDebut: '08:00', heureFin: '12:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 4, heureDebut: '14:00', heureFin: '18:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 5, heureDebut: '08:00', heureFin: '12:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 5, heureDebut: '14:00', heureFin: '18:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 6, heureDebut: '09:00', heureFin: '13:00', estGarde: false, pharmacieId: pharmacie.id },
      { jourSemaine: 0, heureDebut: '10:00', heureFin: '12:00', estGarde: true, pharmacieId: pharmacie.id },
    ];
    await CreneauHoraire.bulkCreate(horaires);
    console.log('Créneaux horaires ajoutés');
  } catch (error) {
    console.error('Erreur lors de l’initialisation :', error);
  } finally {
    await sequelize.close();
  }
}

init();