const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Stock = sequelize.define('Stock', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  pharmacieId: { type: DataTypes.UUID, allowNull: false },
  medicamentId: { type: DataTypes.UUID, allowNull: false },
  quantite: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  prix: { type: DataTypes.FLOAT, allowNull: false },
  derniereMaj: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
});

module.exports = Stock;