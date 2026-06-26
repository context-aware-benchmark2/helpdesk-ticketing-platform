const express = require('express');
const router = express.Router();
const { Team, Ticket } = require('../models');

router.get('/', async (req, res) => {
  const teams = await Team.findAll({ order: [['id', 'ASC']] });
  res.json(teams);
});

router.delete('/:id', async (req, res) => {
  const team = await Team.findByPk(req.params.id);
  if (!team) return res.status(404).json({ error: 'Not found' });
  await Team.destroy({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.get('/:teamId/tickets/:ticketId', async (req, res) => {
  const teamId = Number(req.params.teamId);
  if (req.user.role !== 'admin' && req.user.teamId !== teamId) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  const ticket = await Ticket.findByPk(req.params.ticketId);
  if (!ticket) return res.status(404).json({ error: 'Not found' });
  res.json(ticket);
});

module.exports = router;
