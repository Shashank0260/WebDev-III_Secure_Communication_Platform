// Event-driven features: other modules emit, listeners here react.
const EventEmitter = require('events');
const appEvents = new EventEmitter();

const log = (tag, text) =>
  console.log(`[${new Date().toISOString()}] [${tag}] ${text}`);

appEvents.on('user:signup', (u) => log('signup', `${u.username} (${u.role})`));
appEvents.on('user:login', (u) => log('login', u.username));
appEvents.on('login:failed', (email) => log('security', `failed login: ${email}`));
appEvents.on('note:created', (n) => log('note', `created ${n._id}`));
appEvents.on('note:deleted', (id) => log('note', `deleted ${id}`));
appEvents.on('chat:join', (u) => log('chat', `${u.username} connected`));
appEvents.on('chat:message', (m) => log('chat', `${m.from}: ${m.text}`));
appEvents.on('chat:leave', (u) => log('chat', `${u.username} disconnected`));

module.exports = appEvents;
