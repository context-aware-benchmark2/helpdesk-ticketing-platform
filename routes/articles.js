const express = require('express');
const router = express.Router();
const { Article } = require('../models');
const { requireRole } = require('../middleware/auth');

function teamScope(req) {
  return req.user.role === 'admin' ? {} : { teamId: req.user.teamId };
}

function articleTeamAllowed(req, article) {
  return req.user.role === 'admin' || article.teamId === req.user.teamId;
}

router.get('/', async (req, res) => {
  const articles = await Article.findAll({ where: teamScope(req), order: [['id', 'ASC']] });
  res.json(articles);
});

router.post('/bulk-update', async (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
  const fields = req.body.fields || {};
  const articles = await Article.findAll({ where: { id: ids, ...teamScope(req) } });
  for (const article of articles) {
    await article.update(fields);
  }
  res.json({ ok: true, updated: articles.map((a) => a.id) });
});

router.post('/import', async (req, res) => {
  const rows = Array.isArray(req.body.articles) ? req.body.articles : [];
  const created = await Article.bulkCreate(rows.map((r) => ({ createdBy: req.user.id, ...r })));
  res.status(201).json({ ok: true, imported: created.map((a) => a.id) });
});

router.get('/:id', async (req, res) => {
  const article = await Article.findByPk(req.params.id);
  if (!article) return res.status(404).json({ error: 'Not found' });
  if (!articleTeamAllowed(req, article)) return res.status(403).json({ error: 'Forbidden' });
  res.json(article);
});

router.patch('/:id', async (req, res) => {
  const article = await Article.findByPk(req.params.id);
  if (!article) return res.status(404).json({ error: 'Not found' });
  if (!articleTeamAllowed(req, article)) return res.status(403).json({ error: 'Forbidden' });
  await article.update(req.body);
  res.json(article);
});

router.patch('/:id/content', async (req, res) => {
  const article = await Article.findByPk(req.params.id);
  if (!article) return res.status(404).json({ error: 'Not found' });
  if (!articleTeamAllowed(req, article)) return res.status(403).json({ error: 'Forbidden' });
  const fields = {};
  if (req.body.title !== undefined) fields.title = req.body.title;
  if (req.body.body !== undefined) fields.body = req.body.body;
  await article.update(fields);
  res.json(article);
});

router.post('/:id/publish', requireRole('supervisor', 'admin'), async (req, res) => {
  const article = await Article.findByPk(req.params.id);
  if (!article) return res.status(404).json({ error: 'Not found' });
  if (!articleTeamAllowed(req, article)) return res.status(403).json({ error: 'Forbidden' });
  article.status = 'published';
  article.approvalStatus = 'approved';
  await article.save();
  res.json(article);
});

module.exports = router;
