const express = require('express');
const router = express.Router();
const { Ticket } = require('../models');
const { enqueue, canEscalate, escalateTicket } = require('../services/deferredQueue');

router.post('/:id/escalate', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (!canEscalate(req.user)) return res.status(403).json({ error: 'Forbidden' });
  const updated = await escalateTicket(ticket.id, req.user.email);
  res.json({ ok: true, ticket: updated });
});

router.post('/:id/schedule', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  enqueue({
    ticketId: ticket.id,
    actor: { id: req.user.id, email: req.user.email, role: req.user.role, permissions: req.user.permissions }
  });
  res.status(202).json({ scheduled: true, ticketId: ticket.id });
});

module.exports = router;
