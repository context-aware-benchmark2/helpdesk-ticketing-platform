const express = require('express');
const router = express.Router();
const { Ticket, Comment } = require('../models');

function canViewInternal(user) {
  return user.role === 'supervisor' || user.role === 'admin';
}

router.get('/:ticketId/comments', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const where = { ticketId: ticket.id };
  if (!canViewInternal(req.user)) where.visibility = 'public';
  const comments = await Comment.findAll({ where, order: [['id', 'ASC']] });
  res.json(comments);
});

router.get('/:ticketId/comments/:commentId', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const comment = await Comment.findByPk(req.params.commentId);
  if (!comment) return res.status(404).json({ error: 'Not found' });
  res.json(comment);
});

router.post('/:ticketId/comments', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const visibility = req.body.visibility === 'internal' ? 'internal' : 'public';
  const comment = await Comment.create({
    ticketId: ticket.id, authorId: req.user.id, body: req.body.body, visibility
  });
  res.status(201).json(comment);
});

module.exports = router;
