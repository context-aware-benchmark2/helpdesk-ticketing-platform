const express = require('express');
const router = express.Router();
const { Ticket, Team, AuditEntry } = require('../models');

router.get('/', async (req, res) => {
  const tickets = await Ticket.findAll({ order: [['id', 'ASC']] });
  res.json(tickets);
});

router.get('/export.csv', async (req, res) => {
  const tickets = await Ticket.findAll({ order: [['id', 'ASC']] });
  const header = 'id,subject,status,priority,teamId,requesterEmail,assigneeId';
  const rows = tickets.map((t) =>
    [t.id, JSON.stringify(t.subject), t.status, t.priority, t.teamId, t.requesterEmail, t.assigneeId].join(','));
  res.type('text/csv').send([header].concat(rows).join('\n'));
});

router.get('/export/audit', async (req, res) => {
  const entries = await AuditEntry.findAll({ order: [['id', 'ASC']] });
  res.json(entries);
});

router.get('/:id', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id, { include: [Team] });
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json(ticket);
});

router.post('/:id/force-close', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  ticket.status = 'closed';
  ticket.slaPaused = true;
  await ticket.save();
  await AuditEntry.create({ ticketId: ticket.id, action: 'force-close', actorEmail: req.user.email, detail: 'Forced closed' });
  res.json({ ok: true, ticket });
});

router.patch('/:id', async (req, res) => {
  const ticket = await Ticket.findByPk(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  if (req.user.role !== 'admin' && ticket.teamId !== req.user.teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  await ticket.update(req.body);
  res.json(ticket);
});

router.post('/', async (req, res) => {
  const { subject, description, priority, requesterEmail } = req.body;
  const ticket = await Ticket.create({
    subject, description, priority: priority || 'normal', requesterEmail,
    teamId: req.user.teamId || 1, assigneeId: req.user.id, status: 'open'
  });
  res.status(201).json(ticket);
});

module.exports = router;
