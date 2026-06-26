const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { Agent } = require('../models');
const { requireRole } = require('../middleware/auth');

router.get('/', async (req, res) => {
  const agents = await Agent.findAll({
    attributes: ['id', 'name', 'email', 'role', 'teamId', 'active'],
    order: [['id', 'ASC']]
  });
  res.json(agents);
});

router.post('/', async (req, res) => {
  const { name, email, password, role, teamId } = req.body;
  const agent = await Agent.create({
    name, email,
    passwordHash: bcrypt.hashSync(password || 'Welcome!234', 10),
    role: role || 'agent',
    teamId: teamId || null
  });
  res.status(201).json({ id: agent.id, name: agent.name, email: agent.email, role: agent.role });
});

router.get('/:id', async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  res.json(agent);
});

router.post('/:id/role', requireRole('admin'), async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  agent.role = req.body.role;
  await agent.save();
  res.json({ id: agent.id, role: agent.role });
});

module.exports = router;
