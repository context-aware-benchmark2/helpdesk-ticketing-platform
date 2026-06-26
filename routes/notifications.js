const express = require('express');
const router = express.Router();
const { Notification } = require('../models');

router.get('/', async (req, res) => {
  const notifications = await Notification.findAll({
    where: { agentId: req.user.id },
    order: [['id', 'DESC']]
  });
  res.json(notifications);
});

module.exports = router;
