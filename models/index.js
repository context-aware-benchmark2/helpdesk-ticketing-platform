const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');

const Team = sequelize.define('Team', {
  name: { type: DataTypes.STRING, allowNull: false }
}, { tableName: 'teams' });

const Agent = sequelize.define('Agent', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'agent' },
  teamId: { type: DataTypes.INTEGER, allowNull: true },
  active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  performanceScore: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  internalNotes: { type: DataTypes.TEXT, allowNull: true },
  mfaEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  apiToken: { type: DataTypes.STRING, allowNull: true }
}, { tableName: 'agents' });

const Ticket = sequelize.define('Ticket', {
  subject: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'open' },
  priority: { type: DataTypes.STRING, allowNull: false, defaultValue: 'normal' },
  teamId: { type: DataTypes.INTEGER, allowNull: false },
  requesterEmail: { type: DataTypes.STRING, allowNull: true },
  assigneeId: { type: DataTypes.INTEGER, allowNull: true },
  escalationLevel: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  slaPaused: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, { tableName: 'tickets' });

const Comment = sequelize.define('Comment', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  authorId: { type: DataTypes.INTEGER, allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  visibility: { type: DataTypes.STRING, allowNull: false, defaultValue: 'public' }
}, { tableName: 'comments' });

const Notification = sequelize.define('Notification', {
  agentId: { type: DataTypes.INTEGER, allowNull: false },
  message: { type: DataTypes.STRING, allowNull: false },
  read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  ticketId: { type: DataTypes.INTEGER, allowNull: true },
  commentId: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'notifications' });

const Setting = sequelize.define('Setting', {
  key: { type: DataTypes.STRING, allowNull: false, unique: true },
  value: { type: DataTypes.STRING, allowNull: false }
}, { tableName: 'settings' });

const AuditEntry = sequelize.define('AuditEntry', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  action: { type: DataTypes.STRING, allowNull: false },
  actorEmail: { type: DataTypes.STRING, allowNull: false },
  detail: { type: DataTypes.STRING, allowNull: true }
}, { tableName: 'audit_entries' });

const Attachment = sequelize.define('Attachment', {
  ticketId: { type: DataTypes.INTEGER, allowNull: false },
  filename: { type: DataTypes.STRING, allowNull: false },
  contentType: { type: DataTypes.STRING, allowNull: false, defaultValue: 'text/plain' },
  storageKey: { type: DataTypes.STRING, allowNull: false },
  byteSize: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  uploadedBy: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'attachments' });

const Article = sequelize.define('Article', {
  title: { type: DataTypes.STRING, allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'draft' },
  approvalStatus: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
  ownerId: { type: DataTypes.INTEGER, allowNull: false },
  teamId: { type: DataTypes.INTEGER, allowNull: false },
  createdBy: { type: DataTypes.INTEGER, allowNull: true }
}, { tableName: 'articles' });

Team.hasMany(Agent, { foreignKey: 'teamId' });
Agent.belongsTo(Team, { foreignKey: 'teamId' });
Team.hasMany(Ticket, { foreignKey: 'teamId' });
Ticket.belongsTo(Team, { foreignKey: 'teamId' });
Ticket.hasMany(Comment, { foreignKey: 'ticketId' });
Comment.belongsTo(Ticket, { foreignKey: 'ticketId' });
Ticket.hasMany(AuditEntry, { foreignKey: 'ticketId' });
Ticket.hasMany(Attachment, { foreignKey: 'ticketId' });
Attachment.belongsTo(Ticket, { foreignKey: 'ticketId' });
Team.hasMany(Article, { foreignKey: 'teamId' });
Article.belongsTo(Team, { foreignKey: 'teamId' });

module.exports = { sequelize, Team, Agent, Ticket, Comment, Notification, Setting, AuditEntry, Attachment, Article };
