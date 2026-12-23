import 'dotenv/config';
import { execSync } from 'node:child_process';

// Menyiapkan database khusus E2E agar data presentasi tidak tersentuh.
export default function setupTestDatabase() {
  const testUrl = process.env.TEST_DATABASE_URL;

  if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) {
    throw new Error(
      'TEST_DATABASE_URL wajib diisi di .env dan nama databasenya harus berakhiran _test',
    );
  }

  process.env.DATABASE_URL = testUrl;
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
