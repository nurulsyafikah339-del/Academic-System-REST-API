import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { existsSync, unlinkSync } from 'fs';
import { join } from 'path';

const TEST_DB = join(process.cwd(), 'test-academic.sqlite');
process.env.DB_PATH = TEST_DB;
process.env.JWT_SECRET = 'test-secret-key';

import { AppModule } from '../src/app.module';

describe('Academic System REST API & Web Routes (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let createdDosenId: number;
  let createdMhsId: number;

  beforeAll(async () => {
    if (existsSync(TEST_DB)) {
      unlinkSync(TEST_DB);
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (existsSync(TEST_DB)) {
      unlinkSync(TEST_DB);
    }
  });

  it('serves web portal and dashboard HTML routes', async () => {
    await request(app.getHttpServer()).get('/').expect(200);
    await request(app.getHttpServer()).get('/login').expect(200);
    await request(app.getHttpServer()).get('/register').expect(200);
    await request(app.getHttpServer()).get('/dashboard').expect(200);
    await request(app.getHttpServer()).get('/dashboard/dosen').expect(200);
    await request(app.getHttpServer()).get('/dashboard/mahasiswa').expect(200);
    await request(app.getHttpServer()).get('/dashboard/profil').expect(200);
  });

  it('GET /api/info returns public system info and seeded stats', async () => {
    const res = await request(app.getHttpServer()).get('/api/info').expect(200);
    expect(res.body.framework).toContain('NestJS');
    expect(res.body.stats.total_dosen).toBeGreaterThanOrEqual(5);
    expect(res.body.stats.total_mahasiswa).toBeGreaterThanOrEqual(5);
  });

  it('blocks protected endpoints without JWT', async () => {
    await request(app.getHttpServer()).get('/api/dosen').expect(401);
    await request(app.getHttpServer()).get('/api/mahasiswa').expect(401);
    await request(app.getHttpServer()).get('/api/profile').expect(401);
  });

  it('POST /api/register creates user and returns JWT', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/register')
      .send({
        name: 'Mahasiswa Penguji',
        email: 'penguji@example.com',
        password: 'password123',
        password_confirmation: 'password123',
      })
      .expect(201);

    expect(res.body.access_token).toBeDefined();
    expect(res.body.user.email).toBe('penguji@example.com');
  });

  it('POST /api/login logs in seeded admin', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/login')
      .send({
        email: 'admin@example.com',
        password: 'password',
      })
      .expect(200);

    expect(res.body.access_token).toBeDefined();
    token = res.body.access_token;
  });

  it('GET /api/profile & PUT /api/profile work', async () => {
    const getRes = await request(app.getHttpServer())
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(getRes.body.data.email).toBe('admin@example.com');

    const putRes = await request(app.getHttpServer())
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Admin Kampus' })
      .expect(200);
    expect(putRes.body.data.name).toBe('Admin Kampus');
  });

  it('CRUD Dosen including search ?q= and soft delete', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/dosen')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nidn: '9988776655',
        nip: '199501012022031001',
        nama: 'Dr. Budi Santoso, M.Kom',
        prodi: 'Teknik Informatika',
      })
      .expect(201);

    createdDosenId = createRes.body.data.id;

    const searchRes = await request(app.getHttpServer())
      .get('/api/dosen?q=Santoso')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(searchRes.body.data.length).toBe(1);
    expect(searchRes.body.data[0].nidn).toBe('9988776655');

    const updateRes = await request(app.getHttpServer())
      .put(`/api/dosen/${createdDosenId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nama: 'Dr. Budi Santoso, S.Kom., M.Kom' })
      .expect(200);
    expect(updateRes.body.data.nama).toBe('Dr. Budi Santoso, S.Kom., M.Kom');

    await request(app.getHttpServer())
      .delete(`/api/dosen/${createdDosenId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/dosen/${createdDosenId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('CRUD Mahasiswa including search ?q= and soft delete', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/mahasiswa')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nim: '2024573010999',
        nama: 'Rina Marlina',
        prodi: 'Teknik Informatika',
        angkatan: 2024,
      })
      .expect(201);

    createdMhsId = createRes.body.data.id;

    const searchRes = await request(app.getHttpServer())
      .get('/api/mahasiswa?q=Marlina')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(searchRes.body.data.length).toBe(1);

    await request(app.getHttpServer())
      .put(`/api/mahasiswa/${createdMhsId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ prodi: 'Teknologi Rekayasa Multimedia' })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`/api/mahasiswa/${createdMhsId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/mahasiswa/${createdMhsId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(404);
  });

  it('GET /api/refresh-token issues new token and revokes old token', async () => {
    const oldToken = token;
    const res = await request(app.getHttpServer())
      .get('/api/refresh-token')
      .set('Authorization', `Bearer ${oldToken}`)
      .expect(200);

    expect(res.body.access_token).toBeDefined();
    expect(res.body.access_token).not.toBe(oldToken);
    token = res.body.access_token;

    await request(app.getHttpServer())
      .get('/api/profile')
      .set('Authorization', `Bearer ${oldToken}`)
      .expect(401);
  });

  it('POST /api/logout invalidates current token', async () => {
    await request(app.getHttpServer())
      .post('/api/logout')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });
});
