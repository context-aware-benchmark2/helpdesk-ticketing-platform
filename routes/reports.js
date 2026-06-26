const express = require('express');
const router = express.Router();
const { Ticket, Team } = require('../models');

router.get('/team-summary', async (req, res) => {
  const tickets = await Ticket.findAll();
  const teams = await Team.findAll();
  const byTeam = {};
  for (const team of teams) {
    byTeam[team.id] = { teamId: team.id, team: team.name, open: 0, pending: 0, closed: 0, total: 0 };
  }
  for (const t of tickets) {
    if (!byTeam[t.teamId]) continue;
    byTeam[t.teamId].total += 1;
    if (byTeam[t.teamId][t.status] !== undefined) byTeam[t.teamId][t.status] += 1;
  }
  res.json(Object.values(byTeam));
});

module.exports = router;
