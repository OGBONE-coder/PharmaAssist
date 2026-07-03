const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CreneauHoraire = sequelize.define('CreneauHoraire', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  jourSemaine: { type: DataTypes.INTEGER, allowNull: false },
  heureDebut: { type: DataTypes.STRING, allowNull: false },
  heureFin: { type: DataTypes.STRING, allowNull: false },
  estGarde: { type: DataTypes.BOOLEAN, defaultValue: false },
});

module.exports = CreneauHoraire;