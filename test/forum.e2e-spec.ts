import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import { validationPipe } from './../src/validation.pipe';

interface LoginBody {
  access_token: string;
  user: { id: string };
}

describe('Q&A Forum (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let owner: LoginBody;
  let other: LoginBody;
  let threadId: string;

  // Email unik agar pengujian tidak menyentuh data yang sudah ada.
  const runId = randomUUID();
  const ownerEmail = `owner-${runId}@example.com`;
  const otherEmail = `other-${runId}@example.com`;
  const concurrentEmails = Array.from(
    { length: 10 },
    (_, index) => `user${index}-${runId}@example.com`,
  );
  const password = 'Password123!';

  const api = () => request(app.getHttpServer());

  // Mendaftarkan pengguna uji lalu login.
  async function registerAndLogin(email: string): Promise<LoginBody> {
    await api()
      .post('/api/auth/register')
      .send({ username: 'tester', email, password })
      .expect(201);
    const response = await api()
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);
    return response.body as LoginBody;
  }

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(validationPipe);
    await app.init();
    prisma = app.get(PrismaService);

    // Berhenti sebelum menulis data jika bukan database pengujian.
    const [database] = await prisma.$queryRaw<
      { name: string }[]
    >`SELECT current_database()::text AS name`;
    expect(database.name).toMatch(/_test$/);

    owner = await registerAndLogin(ownerEmail);
    other = await registerAndLogin(otherEmail);

    const response = await api()
      .post('/api/threads')
      .auth(owner.access_token, { type: 'bearer' })
      .send({ title: 'Judul', content: 'Isi' })
      .expect(201);
    threadId = (response.body as { id: string }).id;
  });

  // Hanya menghapus data yang dibuat oleh pengujian ini.
  afterAll(async () => {
    const emails = [ownerEmail, otherEmail, ...concurrentEmails];
    await prisma.thread.deleteMany({
      where: { user: { email: { in: emails } } },
    });
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await app.close();
  });

  it('membuat ID pengguna dan thread secara berurutan', async () => {
    const response = await api()
      .post('/api/threads')
      .auth(owner.access_token, { type: 'bearer' })
      .send({ title: 'Thread kedua', content: 'Isi' })
      .expect(201);
    const secondThread = response.body as { id: string; userId: string };
    const number = (id: string) => Number(id.slice(1));

    expect(owner.user.id).toMatch(/^U\d{3,}$/);
    expect(threadId).toMatch(/^T\d{3,}$/);
    expect(number(other.user.id)).toBe(number(owner.user.id) + 1);
    expect(number(secondThread.id)).toBe(number(threadId) + 1);
    expect(secondThread.userId).toBe(owner.user.id);
  });

  it('ID tetap unik saat request dikirim bersamaan', async () => {
    const users = await Promise.all(
      concurrentEmails.map((email) =>
        api()
          .post('/api/auth/register')
          .send({ username: 'tester', email, password })
          .expect(201),
      ),
    );
    const threads = await Promise.all(
      concurrentEmails.map(() =>
        api()
          .post('/api/threads')
          .auth(other.access_token, { type: 'bearer' })
          .send({ title: 'Bersamaan', content: 'Isi' })
          .expect(201),
      ),
    );
    const uniqueIds = (responses: { body: unknown }[]) =>
      new Set(responses.map(({ body }) => (body as { id: string }).id));

    expect(uniqueIds(users).size).toBe(10);
    expect(uniqueIds(threads).size).toBe(10);
  });

  it('menolak registrasi yang tidak valid', async () => {
    const response = await api()
      .post('/api/auth/register')
      .send({ username: '   ', email: 'salah', password: '123', role: 'admin' })
      .expect(400);

    expect((response.body as { message: string[] }).message).toEqual(
      expect.arrayContaining([
        'Username tidak boleh kosong',
        'Format email tidak valid',
        'Password minimal 8 karakter',
        'Field role tidak diizinkan',
      ]),
    );
  });

  it('menolak email ganda dan password salah', async () => {
    await api()
      .post('/api/auth/register')
      .send({ username: 'tester', email: ownerEmail, password })
      .expect(400);
    await api()
      .post('/api/auth/login')
      .send({ email: ownerEmail, password: 'salah' })
      .expect(401);
  });

  it('profil publik tidak menampilkan email atau password', async () => {
    const response = await api().get(`/api/users/${owner.user.id}`).expect(200);

    expect(Object.keys(response.body as object).sort()).toEqual([
      'createdAt',
      'id',
      'username',
    ]);
    await api().get(`/api/users/U999999999`).expect(404);
    await api().get('/api/users/bukan-id').expect(400);
  });

  it('daftar dan detail thread dapat diakses tanpa login', async () => {
    const response = await api().get('/api/threads').expect(200);

    expect(response.body).toContainEqual(
      expect.objectContaining({ id: threadId }),
    );
    await api().get(`/api/threads/${threadId}`).expect(200);
    await api().get(`/api/threads/T999999999`).expect(404);
  });

  it('endpoint terproteksi menolak request tanpa token', async () => {
    await api().post('/api/threads').send({}).expect(401);
    await api().get('/api/threads/my-threads').expect(401);
    await api().put(`/api/threads/${threadId}`).send({}).expect(401);
    await api().delete(`/api/threads/${threadId}`).expect(401);
  });

  it('my-threads hanya berisi thread milik pengguna yang login', async () => {
    const mine = await api()
      .get('/api/threads/my-threads')
      .auth(owner.access_token, { type: 'bearer' })
      .expect(200);
    const others = await api()
      .get('/api/threads/my-threads')
      .auth(other.access_token, { type: 'bearer' })
      .expect(200);

    const ownerIds = (body: unknown) =>
      new Set((body as { userId: string }[]).map((thread) => thread.userId));

    expect(ownerIds(mine.body)).toEqual(new Set([owner.user.id]));
    expect(ownerIds(others.body)).toEqual(new Set([other.user.id]));
  });

  it('menolak isi thread yang kosong atau null', async () => {
    await api()
      .post('/api/threads')
      .auth(owner.access_token, { type: 'bearer' })
      .send({ title: ' ', content: '' })
      .expect(400);
    await api()
      .put(`/api/threads/${threadId}`)
      .auth(owner.access_token, { type: 'bearer' })
      .send({ title: null })
      .expect(400);
  });

  it('hanya pemilik yang dapat mengubah dan menghapus thread', async () => {
    const url = `/api/threads/${threadId}`;

    await api()
      .put(url)
      .auth(other.access_token, { type: 'bearer' })
      .send({ title: 'Diubah' })
      .expect(403);
    await api()
      .delete(url)
      .auth(other.access_token, { type: 'bearer' })
      .expect(403);

    const updated = await api()
      .put(url)
      .auth(owner.access_token, { type: 'bearer' })
      .send({ title: 'Diubah' })
      .expect(200);
    expect(updated.body).toMatchObject({ title: 'Diubah', content: 'Isi' });

    await api()
      .delete(url)
      .auth(owner.access_token, { type: 'bearer' })
      .expect(200);
    await api().get(url).expect(404);
  });
});
