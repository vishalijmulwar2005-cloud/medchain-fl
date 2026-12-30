// Usage: npm run seed   (wipes the database and recreates the demo consortium)
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

await connectDB(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/medchain_fl');
await seedDatabase({ reset: true });
console.log('Seeded 4 hospitals, 1,680 synthetic patients, 4 disease models and the genesis block.');
await mongoose.disconnect();
