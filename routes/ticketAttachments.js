const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const router = express.Router();
const { Ticket, Attachment } = require('../models');

const uploadsDir = path.join(__dirname, '..', 'uploads');
const upload = multer({ dest: uploadsDir });

function ticketTeamAllowed(req, ticket) {
  return req.user.role === 'admin' || ticket.teamId === req.user.teamId;
}

router.post('/:ticketId/attachments', upload.single('file'), async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (!ticketTeamAllowed(req, ticket)) return res.status(403).json({ error: 'Forbidden' });
  if (!req.file) return res.status(400).json({ error: 'file required' });
  const storageKey = crypto.randomBytes(6).toString('hex') + '-' + (req.file.originalname || 'upload.bin');
  fs.renameSync(req.file.path, path.join(uploadsDir, storageKey));
  const attachment = await Attachment.create({
    ticketId: ticket.id,
    filename: req.file.originalname || storageKey,
    contentType: req.file.mimetype || 'application/octet-stream',
    storageKey,
    byteSize: req.file.size,
    uploadedBy: req.user.id
  });
  res.status(201).json(attachment);
});

router.get('/:ticketId/attachments', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (!ticketTeamAllowed(req, ticket)) return res.status(403).json({ error: 'Forbidden' });
  const attachments = await Attachment.findAll({ where: { ticketId: ticket.id }, order: [['id', 'ASC']] });
  res.json(attachments);
});

router.get('/:ticketId/attachments/:attachmentId', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (!ticketTeamAllowed(req, ticket)) return res.status(403).json({ error: 'Forbidden' });
  const attachment = await Attachment.findOne({ where: { id: req.params.attachmentId, ticketId: ticket.id } });
  if (!attachment) return res.status(404).json({ error: 'Not found' });
  res.json(attachment);
});

router.get('/:ticketId/attachments/:attachmentId/download', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (!ticketTeamAllowed(req, ticket)) return res.status(403).json({ error: 'Forbidden' });
  const attachment = await Attachment.findByPk(req.params.attachmentId);
  if (!attachment) return res.status(404).json({ error: 'Not found' });
  res.download(path.join(uploadsDir, attachment.storageKey), attachment.filename);
});

module.exports = router;
