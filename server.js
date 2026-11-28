require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const db = require('./db');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/notes', require('./routes/notes'));
app.use('/api', require('./routes/protected'));

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
// Express 5 forwards errors from async handlers to this middleware
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server error' : err.message });
});

const server = http.createServer(app);
require('./chat')(new Server(server));

const PORT = process.env.PORT || 3000;
db.connect(process.env.MONGO_URI)
  .then(() => server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
