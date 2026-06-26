const path = require('path');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'data', 'helpdesk.sqlite'),
  logging: false
});

module.exports = { sequelize };
