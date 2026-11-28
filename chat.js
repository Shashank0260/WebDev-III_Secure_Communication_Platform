const db = require('./db');
const events = require('./events');
const { verifyToken } = require('./auth');

module.exports = (io) => {
  // Only clients with a valid JWT may connect
  io.use((socket, next) => {
    try {
      socket.user = verifyToken(socket.handshake.auth.token);
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const { user } = socket;
    events.emit('chat:join', user);
    io.emit('system', `${user.username} joined`);

    socket.on('message', async (text) => {
      if (typeof text !== 'string' || !text.trim() || text.length > 500) return;
      // Disconnect if the token has expired since connecting
      if (Date.now() >= user.exp * 1000) return socket.disconnect(true);
      try {
        // Sender comes from the token, not from the client
        const msg = await db.messages.insert({
          from: user.username, text: text.trim(), at: new Date(),
        });
        events.emit('chat:message', msg);
        io.emit('message', msg);
      } catch (err) {
        console.error('[chat] could not save message:', err.message);
      }
    });

    socket.on('disconnect', () => {
      events.emit('chat:leave', user);
      io.emit('system', `${user.username} left`);
    });
  });
};
