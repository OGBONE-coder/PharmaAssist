const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('pharma_assist', 'postgres', '23zak2005', {
  host: 'localhost',
  port: 5432,
  dialect: 'postgres',
  logging: false,
});

module.exports = { sequelize };