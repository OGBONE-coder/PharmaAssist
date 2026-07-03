const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Interaction = sequelize.define('Interaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  medicament1Id: { type: DataTypes.UUID, allowNull: false },
  medicament2Id: { type: DataTypes.UUID, allowNull: false },
  niveau: {
    type: DataTypes.ENUM('faible', 'modéré', 'élevé'),
    allowNull: false,
  },
  description: { type: DataTypes.TEXT, allowNull: false },
});

module.exports = Interaction;