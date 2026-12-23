-- Mengganti ID UUID menjadi ID berurutan (U001, T101) tanpa menghapus data.
-- "Thread"."userId" ikut berubah otomatis karena foreign key memakai ON UPDATE CASCADE.

-- Satu transaksi: jika ada langkah yang gagal, semua perubahan dibatalkan.
BEGIN;

CREATE SEQUENCE "user_id_seq";
CREATE SEQUENCE "thread_id_seq";

-- 1. Pengguna contoh dari soal.
UPDATE "User" SET "id" = 'U001' WHERE "email" = 'johndoe@example.com';
UPDATE "User" SET "id" = 'U002' WHERE "email" = 'jane@example.com';

-- 2. Thread contoh dari soal, dicari dari ID seed lama atau dari judul dan pemiliknya.
UPDATE "Thread" SET "id" = 'T101' WHERE "id" = (
  SELECT "id" FROM "Thread"
  WHERE "id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e01'
    OR ("userId" = 'U001' AND "title" = 'How do I set up environment variables in Node.js?')
  ORDER BY ("id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e01') DESC, "createdAt", "id"
  LIMIT 1
);

UPDATE "Thread" SET "id" = 'T102' WHERE "id" = (
  SELECT "id" FROM "Thread"
  WHERE "id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e02'
    OR ("userId" = 'U002' AND "title" = 'When should I use PostgreSQL vs MongoDB?')
  ORDER BY ("id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e02') DESC, "createdAt", "id"
  LIMIT 1
);

UPDATE "Thread" SET "id" = 'T103' WHERE "id" = (
  SELECT "id" FROM "Thread"
  WHERE "id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e03'
    OR ("userId" = 'U001' AND "title" = 'Getting a CORS error when hitting the API from React')
  ORDER BY ("id" = 'c1d2e3f4-1a2b-4c3d-8e4f-5a6b7c8d9e03') DESC, "createdAt", "id"
  LIMIT 1
);

-- 3. Data lainnya mendapat nomor berikutnya, diurutkan dari yang paling lama.
-- U001-U002 dan T101-T103 tetap disediakan untuk data contoh dari soal.
UPDATE "User" SET "id" = numbered."newId"
FROM (
  SELECT
    "id" AS "oldId",
    'U' || to_char(2 + row_number() OVER (ORDER BY "createdAt", "id"), 'FM999999000') AS "newId"
  FROM "User"
  WHERE "id" NOT IN ('U001', 'U002')
) AS numbered
WHERE "User"."id" = numbered."oldId";

UPDATE "Thread" SET "id" = numbered."newId"
FROM (
  SELECT
    "id" AS "oldId",
    'T' || to_char(103 + row_number() OVER (ORDER BY "createdAt", "id"), 'FM999999000') AS "newId"
  FROM "Thread"
  WHERE "id" NOT IN ('T101', 'T102', 'T103')
) AS numbered
WHERE "Thread"."id" = numbered."oldId";

-- 4. Sequence melanjutkan dari ID terbesar (minimal U002 dan T103).
SELECT setval('user_id_seq', GREATEST(2, (SELECT MAX(SUBSTRING("id" FROM 2)::int) FROM "User")));
SELECT setval('thread_id_seq', GREATEST(103, (SELECT MAX(SUBSTRING("id" FROM 2)::int) FROM "Thread")));

-- 5. Data baru mendapat ID otomatis dari sequence.
ALTER TABLE "User" ALTER COLUMN "id"
  SET DEFAULT ('U' || to_char(nextval('user_id_seq'), 'FM999999000'));
ALTER TABLE "Thread" ALTER COLUMN "id"
  SET DEFAULT ('T' || to_char(nextval('thread_id_seq'), 'FM999999000'));

COMMIT;
