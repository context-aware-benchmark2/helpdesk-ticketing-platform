const express = require('express');
const router = express.Router();
const { Setting } = require('../models');

const SLA_KEYS = {
  firstResponseMinutes: 'sla.firstResponseMinutes',
  resolutionHours: 'sla.resolutionHours',
  escalationThreshold: 'sla.escalationThreshold'
};

router.get('/', async (req, res) => {
  const settings = await Setting.findAll({ order: [['key', 'ASC']] });
  res.json(settings);
});

router.put('/sla', async (req, res) => {
  const updated = [];
  for (const [field, key] of Object.entries(SLA_KEYS)) {
    if (req.body[field] !== undefined) {
      await Setting.upsert({ key, value: String(req.body[field]) });
      updated.push(key);
    }
  }
  res.json({ ok: true, updated });
});

module.exports = router;
