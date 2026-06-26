const express = require('express');
const router = express.Router();
const { Article } = require('../models');

router.post('/jobs/auto-approve', async (req, res) => {
  const pending = await Article.findAll({ where: { approvalStatus: 'pending' }, order: [['id', 'ASC']] });
  for (const article of pending) {
    article.approvalStatus = 'approved';
    article.status = 'published';
    await article.save();
  }
  res.json({ ok: true, approved: pending.map((a) => a.id) });
});

module.exports = router;
