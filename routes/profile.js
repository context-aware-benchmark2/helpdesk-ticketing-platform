const express = require('express');
const router = express.Router();
const { Agent } = require('../models');

router.get('/', async (req, res) => {
  const agent = await Agent.findByPk(req.user.id, {
    attributes: ['id', 'name', 'email', 'role', 'teamId']
  });
  res.json(agent);
});

router.patch('/', async (req, res) => {
  const agent = await Agent.findByPk(req.user.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  await agent.update(req.body);
  res.json({ id: agent.id, name: agent.name, email: agent.email, role: agent.role, teamId: agent.teamId });
});

router.patch('/contact', async (req, res) => {
  const agent = await Agent.findByPk(req.user.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  const fields = {};
  if (req.body.name !== undefined) fields.name = req.body.name;
  if (req.body.email !== undefined) fields.email = req.body.email;
  await agent.update(fields);
  res.json({ id: agent.id, name: agent.name, email: agent.email });
});

module.exports = router;
