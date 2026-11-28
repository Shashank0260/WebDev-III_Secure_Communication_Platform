const router = require('express').Router();
const bcrypt = require('bcrypt');
const db = require('../db');
const events = require('../events');
const { signToken } = require('../auth');

const isText = (v) => typeof v === 'string' && v.trim().length > 0;

router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body || {};
  if (![username, email, password].every(isText)) {
    return res.status(400).json({ error: 'username, email and password are required' });
  }
  // bcrypt only uses the first 72 bytes of a password
  if (password.length < 6 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'password must be 6 to 72 characters' });
  }
  const mail = email.trim().toLowerCase();
  if (await db.users.findOne({ email: mail })) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  const hash = await bcrypt.hash(password, 10);
  // The role is decided by the server, never read from the request body
  const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const user = await db.users.insert({
    username: username.trim(),
    email: mail,
    password: hash,
    role: mail === adminEmail ? 'admin' : 'user',
  });
  events.emit('user:signup', user);
  res.status(201).json({
    message: 'Signup successful',
    user: { id: user._id, username: user.username, role: user.role },
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (![email, password].every(isText)) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  const mail = email.trim().toLowerCase();
  const user = await db.users.findOne({ email: mail });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    events.emit('login:failed', mail);
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  events.emit('user:login', user);
  res.json({ message: 'Login successful', token: signToken(user) });
});

module.exports = router;
