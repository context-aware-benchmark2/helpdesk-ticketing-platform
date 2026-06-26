const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const { Attachment } = require('../models');

const uploadsDir = path.join(__dirname, '..', 'uploads');

router.get('/', async (req, res) => {
  const attachments = await Attachment.findAll({ order: [['id', 'ASC']] });
  res.json(attachments);
});

router.get('/export', async (req, res) => {
  const attachments = await Attachment.findAll({ order: [['id', 'ASC']] });
  const bundle = attachments.map((a) => {
    let content = '';
    try { content = fs.readFileSync(path.join(uploadsDir, a.storageKey), 'utf8'); } catch (e) { content = ''; }
    return { id: a.id, ticketId: a.ticketId, filename: a.filename, contentType: a.contentType, content };
  });
  res.json({ generatedBy: req.user.email, count: bundle.length, attachments: bundle });
});

module.exports = router;
