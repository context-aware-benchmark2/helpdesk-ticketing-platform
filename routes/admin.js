const express = require('express');
const router = express.Router();
const { Agent, Setting } = require('../models');

router.get('/security-review', async (req, res) => {
  const agents = await Agent.findAll({
    attributes: ['id', 'name', 'email', 'role', 'active', 'performanceScore', 'internalNotes'],
    order: [['id', 'ASC']]
  });
  const settings = await Setting.findAll();
  res.json({
    generatedBy: req.user.email,
    agents,
    settings,
    posture: {
      totalAgents: agents.length,
      inactiveAgents: agents.filter((a) => !a.active).length,
      admins: agents.filter((a) => a.role === 'admin').length
    }
  });
});

module.exports = router;
