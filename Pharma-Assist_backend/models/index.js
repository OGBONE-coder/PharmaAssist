const Pharmacie = require('./Pharmacie');
const CreneauHoraire = require('./CreneauHoraire');
const Medicament = require('./Medicament');
const Stock = require('./Stock');
const Interaction = require('./Interaction');
const Avis = require('./Avis');
const { sequelize } = require('../config/database');
const Invitation = require('./Invitation'); // NOUVEAU

// Associations
Pharmacie.hasMany(CreneauHoraire, { foreignKey: 'pharmacieId', onDelete: 'CASCADE' });
CreneauHoraire.belongsTo(Pharmacie, { foreignKey: 'pharmacieId' });

Pharmacie.hasMany(Stock, { foreignKey: 'pharmacieId', onDelete: 'CASCADE' });
Stock.belongsTo(Pharmacie, { foreignKey: 'pharmacieId' });
Medicament.hasMany(Stock, { foreignKey: 'medicamentId', onDelete: 'CASCADE' });
Stock.belongsTo(Medicament, { foreignKey: 'medicamentId' });

Medicament.hasMany(Interaction, { foreignKey: 'medicament1Id', as: 'interactions1' });
Interaction.belongsTo(Medicament, { foreignKey: 'medicament1Id', as: 'medicament1' });
Medicament.hasMany(Interaction, { foreignKey: 'medicament2Id', as: 'interactions2' });
Interaction.belongsTo(Medicament, { foreignKey: 'medicament2Id', as: 'medicament2' });

Pharmacie.hasMany(Avis, { foreignKey: 'pharmacieId', onDelete: 'CASCADE' });
Avis.belongsTo(Pharmacie, { foreignKey: 'pharmacieId' });

Pharmacie.hasMany(Invitation, { foreignKey: 'pharmacieId', onDelete: 'CASCADE' });
Invitation.belongsTo(Pharmacie, { foreignKey: 'pharmacieId' });

module.exports = {
  Pharmacie,
  CreneauHoraire,
  Medicament,
  Stock,
  Interaction,
  Avis,
  Invitation,
};
 