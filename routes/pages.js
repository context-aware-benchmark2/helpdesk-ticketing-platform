const express = require('express');
const router = express.Router();
const { Agent, Team, Ticket, Comment, Setting, Notification, Article } = require('../models');

function nav(user) {
  return { user };
}

router.get('/dashboard', async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { teamId: req.user.teamId };
  const tickets = await Ticket.findAll({ where, order: [['id', 'ASC']] });
  const notifications = await Notification.findAll({ where: { agentId: req.user.id }, order: [['id', 'DESC']] });
  res.render('dashboard', { ...nav(req.user), tickets, notifications });
});

router.get('/tickets/:id', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id, { include: [Team] });
  if (!ticket) return res.status(404).render('error', { ...nav(req.user), message: 'Ticket not found' });
  const canInternal = req.user.role === 'supervisor' || req.user.role === 'admin';
  const where = { ticketId: ticket.id };
  if (!canInternal) where.visibility = 'public';
  const comments = await Comment.findAll({ where, order: [['id', 'ASC']] });
  res.render('ticket', { ...nav(req.user), ticket, comments });
});

router.get('/profile', async (req, res) => {
  const agent = await Agent.findByPk(req.user.id);
  res.render('profile', { ...nav(req.user), agent });
});

router.get('/admin/agents', async (req, res) => {
  const agents = await Agent.findAll({ order: [['id', 'ASC']] });
  const teams = await Team.findAll();
  res.render('agents', { ...nav(req.user), agents, teams });
});

router.get('/admin/teams', async (req, res) => {
  const teams = await Team.findAll({ order: [['id', 'ASC']] });
  res.render('teams', { ...nav(req.user), teams });
});

router.get('/reports', async (req, res) => {
  res.render('reports', { ...nav(req.user) });
});

router.get('/knowledge', async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { teamId: req.user.teamId };
  const articles = await Article.findAll({ where, order: [['id', 'ASC']] });
  res.render('knowledge', { ...nav(req.user), articles });
});

router.get('/admin/attachments', async (req, res) => {
  res.render('attachments', { ...nav(req.user) });
});

router.get('/admin/settings', async (req, res) => {
  const settings = await Setting.findAll({ order: [['key', 'ASC']] });
  res.render('settings', { ...nav(req.user), settings });
});

router.get('/admin/security-review', async (req, res) => {
  res.render('security-review', { ...nav(req.user) });
});

module.exports = router;
