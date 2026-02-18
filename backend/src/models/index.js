const { Sequelize } = require('sequelize');
const config = require('../config');

const sequelize = new Sequelize(
  config.database.database,
  config.database.username,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: config.database.dialect,
    logging: config.database.logging,
  }
);

const Opportunity = require('./Opportunity')(sequelize, Sequelize.DataTypes);
const AuditLog = require('./AuditLog')(sequelize, Sequelize.DataTypes);

// Define associations
Opportunity.hasMany(AuditLog, { foreignKey: 'opportunity_id', as: 'auditLogs' });
AuditLog.belongsTo(Opportunity, { foreignKey: 'opportunity_id', as: 'opportunity' });

const db = {
  sequelize,
  Sequelize,
  Opportunity,
  AuditLog,
};

module.exports = db;
