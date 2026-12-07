import 'dotenv/config';
import { connectDatabase } from '../db/store';
import { ensureSeeded } from './seedData';

async function main() {
  await connectDatabase();
  const res = await ensureSeeded();
  console.log(res.seeded ? '[vYou Seed] Seed completed successfully.' : '[vYou Seed] Database already seeded.');
  process.exit(0);
}

main().catch((err) => {
  console.error('[vYou Seed] Error:', err);
  process.exit(1);
});
