const router = require('express').Router();
const db = require('../db');
const { authenticate, authorize } = require('../auth');

// Any logged-in user
router.get('/profile', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// Admin only
router.get('/admin/users', authenticate, authorize('admin'), async (req, res) => {
  const users = await db.users.find();
  res.json(users.map(({ password, ...safe }) => safe));
});

module.exports = router;
