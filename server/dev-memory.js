import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create({
  instance: { dbName: 'medchain_fl' },
});

const uri = mongod.getUri('medchain_fl');
process.env.MONGO_URI = uri;
console.log(`In-memory MongoDB started at ${uri}`);

const shutdown = async () => {
  await mongod.stop();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await import('./server.js');
