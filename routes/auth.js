const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const { Agent } = require('../models');
const { signToken } = require('../config/auth');

router.get('/', (req, res) => res.redirect('/dashboard'));

router.get('/login', (req, res) => {
  res.render('login', { layout: false, error: null });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const agent = await Agent.findOne({ where: { email } });
  if (!agent || !agent.active || !bcrypt.compareSync(password || '', agent.passwordHash)) {
    return res.status(401).render('login', { layout: false, error: 'Invalid credentials' });
  }
  const token = signToken(agent);
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax' });
  res.redirect('/dashboard');
});

router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

module.exports = router;
