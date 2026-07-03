// models/Pharmacie.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Pharmacie = sequelize.define('Pharmacie', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  nom: { type: DataTypes.STRING, allowNull: false },
  titre: { type: DataTypes.STRING, allowNull: true }, // ← nouveau
  description: { type: DataTypes.TEXT, allowNull: true }, // ← nouveau
  image: { type: DataTypes.STRING, allowNull: true }, // ← URL ou chemin
  adresse: { type: DataTypes.STRING, allowNull: false },
  telephone: { type: DataTypes.STRING, allowNull: false },
  latitude: { type: DataTypes.FLOAT, allowNull: true },
  longitude: { type: DataTypes.FLOAT, allowNull: true },
  statut: {
    type: DataTypes.ENUM('inactif', 'actif'),
    defaultValue: 'inactif',
  },
});

module.exports = Pharmacie;