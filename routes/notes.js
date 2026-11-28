// Every query includes owner, so users can only touch their own notes.
const router = require('express').Router();
const db = require('../db');
const events = require('../events');
const { authenticate } = require('../auth');

const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const mine = (req) => ({ _id: req.params.id, owner: req.user.id });
const notFound = (res) => res.status(404).json({ error: 'Note not found' });

router.use(authenticate);

router.post('/', async (req, res) => {
  const { title, content } = req.body || {};
  if (![title, content].every(isText)) {
    return res.status(400).json({ error: 'title and content are required' });
  }
  const note = await db.notes.insert({
    title, content, owner: req.user.id, createdAt: new Date(),
  });
  events.emit('note:created', note);
  res.status(201).json(note);
});

router.get('/', async (req, res) => {
  res.json(await db.notes.find({ owner: req.user.id }));
});

router.get('/:id', async (req, res) => {
  const note = await db.notes.findOne(mine(req));
  if (!note) return notFound(res);
  res.json(note);
});

router.put('/:id', async (req, res) => {
  const changes = {};
  for (const key of ['title', 'content']) {
    const value = (req.body || {})[key];
    if (value === undefined) continue;
    if (!isText(value)) return res.status(400).json({ error: `${key} must be non-empty text` });
    changes[key] = value;
  }
  if (!Object.keys(changes).length) {
    return res.status(400).json({ error: 'Provide title or content' });
  }
  const note = await db.notes.update(mine(req), changes);
  if (!note) return notFound(res);
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  if (!(await db.notes.remove(mine(req)))) return notFound(res);
  events.emit('note:deleted', req.params.id);
  res.json({ message: 'Note deleted' });
});

module.exports = router;
