// Data layer: MongoDB if MONGO_URI is set, otherwise in-memory.
const { randomUUID } = require('crypto');

function memoryCollection() {
  const rows = [];
  const match = (row, q) => Object.entries(q).every(([k, v]) => row[k] === v);
  return {
    async insert(doc) {
      const row = { _id: randomUUID(), ...doc };
      rows.push(row);
      return { ...row };
    },
    async find(q = {}) {
      return rows.filter((r) => match(r, q)).map((r) => ({ ...r }));
    },
    async findOne(q) {
      const row = rows.find((r) => match(r, q));
      return row ? { ...row } : null;
    },
    async update(q, changes) {
      const row = rows.find((r) => match(r, q));
      if (!row) return null;
      Object.assign(row, changes);
      return { ...row };
    },
    async remove(q) {
      const i = rows.findIndex((r) => match(r, q));
      if (i === -1) return false;
      rows.splice(i, 1);
      return true;
    },
  };
}

function mongoCollection(col) {
  return {
    async insert(doc) {
      const row = { _id: randomUUID(), ...doc };
      await col.insertOne(row);
      return row;
    },
    find: (q = {}) => col.find(q).toArray(),
    findOne: (q) => col.findOne(q),
    update: (q, changes) =>
      col.findOneAndUpdate(q, { $set: changes }, { returnDocument: 'after' }),
    remove: async (q) => (await col.deleteOne(q)).deletedCount === 1,
  };
}

const db = {};

db.connect = async (uri) => {
  const names = ['users', 'notes', 'messages'];
  if (!uri) {
    names.forEach((n) => (db[n] = memoryCollection()));
    console.log('[db] using in-memory storage');
    return;
  }
  const { MongoClient } = require('mongodb');
  const client = await new MongoClient(uri).connect();
  const mongo = client.db();
  await mongo.collection('users').createIndex({ email: 1 }, { unique: true });
  names.forEach((n) => (db[n] = mongoCollection(mongo.collection(n))));
  console.log('[db] connected to MongoDB');
};

module.exports = db;
