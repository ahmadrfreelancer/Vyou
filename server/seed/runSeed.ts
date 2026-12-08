import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase, isMongoMode } from '../db/store.js';
import { ensureSeeded } from './seedData.js';

async function main() {
  try {
    await connectDatabase();
    const res = await ensureSeeded();
    console.log(res.seeded ? '[vYou Seed] Seed completed successfully.' : '[vYou Seed] Database already seeded.');
  } finally {
    if (isMongoMode()) {
      await mongoose.disconnect();
    }
  }
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('[vYou Seed] Error:', err);
    process.exit(1);
  });
