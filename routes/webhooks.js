const express = require('express');
const router = express.Router();
const { Ticket, AuditEntry } = require('../models');

router.post('/ticket-events', async (req, res) => {
  const { ticketId, action, assigneeId } = req.body;
  const ticket = await Ticket.findByPk(ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (action === 'force-close') {
    ticket.status = 'closed';
    ticket.slaPaused = true;
  } else if (action === 'reassign') {
    ticket.assigneeId = assigneeId;
  } else if (action === 'reopen') {
    ticket.status = 'open';
    ticket.slaPaused = false;
  }
  await ticket.save();
  await AuditEntry.create({ ticketId: ticket.id, action: 'webhook:' + action, actorEmail: req.user.email, detail: 'Applied via ticket-events webhook' });
  res.json({ ok: true, ticket });
});

module.exports = router;
