import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Password demo untuk kedua akun contoh.
const DEMO_PASSWORD = 'Password123!';

// Data contoh dari soal.
const users = [
  {
    id: 'U001',
    username: 'johndoe',
    email: 'johndoe@example.com',
    createdAt: new Date('2026-04-20T10:00:00Z'),
  },
  {
    id: 'U002',
    username: 'janedoe',
    email: 'jane@example.com',
    createdAt: new Date('2026-04-21T14:30:00Z'),
  },
];

const threads = [
  {
    id: 'T101',
    ownerEmail: 'johndoe@example.com',
    title: 'How do I set up environment variables in Node.js?',
    content:
      'I am new to backend development and confused about how to hide my API keys. Could someone explain how to use dotenv?',
    createdAt: new Date('2026-04-22T08:15:00Z'),
    updatedAt: new Date('2026-04-22T08:15:00Z'),
  },
  {
    id: 'T102',
    ownerEmail: 'jane@example.com',
    title: 'When should I use PostgreSQL vs MongoDB?',
    content:
      'For a medium-scale e-commerce project, which database is more recommended and why?',
    createdAt: new Date('2026-04-22T09:45:00Z'),
    updatedAt: new Date('2026-04-22T10:00:00Z'),
  },
  {
    id: 'T103',
    ownerEmail: 'johndoe@example.com',
    title: 'Getting a CORS error when hitting the API from React',
    content:
      "I keep getting an 'Access-Control-Allow-Origin' error. How do I handle this on the Express.js side?",
    createdAt: new Date('2026-04-22T11:20:00Z'),
    updatedAt: new Date('2026-04-22T11:20:00Z'),
  },
];

// Menyamakan sequence dengan ID terbesar agar ID berikutnya tidak bentrok.
// Tabel dikunci sebentar supaya tidak ada data baru yang masuk saat sinkronisasi.
async function syncSequences() {
  await prisma.$transaction([
    prisma.$executeRaw`LOCK TABLE "User", "Thread" IN SHARE ROW EXCLUSIVE MODE`,
    prisma.$executeRaw`SELECT setval('user_id_seq', GREATEST(2, (SELECT MAX(SUBSTRING("id" FROM 2)::int) FROM "User")))`,
    prisma.$executeRaw`SELECT setval('thread_id_seq', GREATEST(103, (SELECT MAX(SUBSTRING("id" FROM 2)::int) FROM "Thread")))`,
  ]);
}

// Menambahkan data contoh tanpa mengubah data yang sudah ada.
async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, passwordHash },
    });
  }

  for (const { ownerEmail, ...thread } of threads) {
    await prisma.thread.upsert({
      where: { id: thread.id },
      update: {},
      create: { ...thread, user: { connect: { email: ownerEmail } } },
    });
  }

  await syncSequences();

  console.log('Seed selesai: 2 pengguna dan 3 thread contoh tersedia.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
