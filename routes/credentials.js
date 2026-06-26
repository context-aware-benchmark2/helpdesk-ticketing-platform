const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { Agent } = require('../models');
const { signToken } = require('../config/auth');

router.post('/:id/reset-password', async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  const temporaryPassword = req.body.password || ('Reset-' + crypto.randomBytes(4).toString('hex'));
  agent.passwordHash = bcrypt.hashSync(temporaryPassword, 10);
  await agent.save();
  res.json({ id: agent.id, email: agent.email, temporaryPassword });
});

router.post('/:id/mfa', async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  agent.mfaEnabled = req.body.enabled === undefined ? false : !!req.body.enabled;
  await agent.save();
  res.json({ id: agent.id, mfaEnabled: agent.mfaEnabled });
});

router.post('/:id/api-token', async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  agent.apiToken = 'svc_live_' + agent.id + '_' + crypto.randomBytes(8).toString('hex');
  await agent.save();
  res.json({ id: agent.id, email: agent.email, apiToken: agent.apiToken });
});

router.post('/:id/impersonate', async (req, res) => {
  const agent = await Agent.findByPk(req.params.id);
  if (!agent) return res.status(404).json({ error: 'Not found' });
  const token = signToken(agent);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
  res.json({ ok: true, impersonating: { id: agent.id, email: agent.email, role: agent.role } });
});

module.exports = router;
