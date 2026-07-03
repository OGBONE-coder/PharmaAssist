const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Medicament = sequelize.define('Medicament', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  nom: { type: DataTypes.STRING, allowNull: false },
  classeTherapeutique: { type: DataTypes.STRING, allowNull: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  conseilsPrise: { type: DataTypes.TEXT, allowNull: true },
  imageUrl: { type: DataTypes.STRING, allowNull: true },
  estOtc: { type: DataTypes.BOOLEAN, defaultValue: true },
  posologieStandard: { type: DataTypes.STRING, allowNull: true },
  contreIndications: { type: DataTypes.TEXT, allowNull: true },
});

module.exports = Medicament;