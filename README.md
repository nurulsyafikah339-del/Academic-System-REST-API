# Academic Information System REST API & Dashboard (NestJS)

Aplikasi **Full-Stack NestJS** (1 project) yang menyediakan:
1. **REST API (`/api/*`)** dengan autentikasi **JWT Bearer**, validasi DTO, pencarian (`?q=`), filter Prodi (`?prodi=`), paginasi (`?page=&limit=`), dan **soft delete** menggunakan **SQLite + TypeORM**.
2. **Web Dashboard & Dokumentasi API** di port yang sama (`http://localhost:3000`):
   - `/` : Beranda & Daftar Endpoint API (beserta contoh cURL)
   - `/login` & `/register` : Halaman Login & Registrasi akun
   - `/dashboard` : Ringkasan sistem
   - `/dashboard/dosen` : CRUD Data Dosen (Tambah, Edit, Hapus soft delete, Cari, Filter Prodi)
   - `/dashboard/mahasiswa` : CRUD Data Mahasiswa (Tambah, Edit, Hapus soft delete, Cari, Filter Prodi)
   - `/dashboard/profil` : Edit Profil, Ubah Password, Refresh Token & Logout

## Cara Menjalankan

```bash
npm install
npm run start:dev
```

Buka browser di: `http://localhost:3000`

### Akun Default (Seed Otomatis)
- **Email**: `admin@example.com`
- **Password**: `password`

Saat pertama kali dijalankan, aplikasi otomatis membuat file SQLite `database.sqlite` beserta data contoh Dosen dan Mahasiswa.

## Daftar Endpoint API

### Authentication
- `POST /api/register` — Registrasi akun baru (`name`, `email`, `password`, `password_confirmation`)
- `POST /api/login` — Login (`email`, `password`) dan mendapatkan JWT token
- `GET /api/refresh-token` — Perbarui JWT token aktif & invalidate token lama *(Bearer token)*
- `POST /api/logout` — Nonaktifkan JWT token aktif *(Bearer token)*

### Profil *(Bearer token)*
- `GET /api/profile` — Ambil profil user login
- `PUT /api/profile` — Update nama, email, atau password

### Mahasiswa *(Bearer token)*
- `GET /api/mahasiswa` — Daftar mahasiswa (`?q=`, `?prodi=`, `?page=`, `?limit=`)
- `POST /api/mahasiswa` — Tambah mahasiswa
- `GET /api/mahasiswa/:id` — Detail mahasiswa
- `PUT /api/mahasiswa/:id` — Update mahasiswa
- `DELETE /api/mahasiswa/:id` — Soft delete mahasiswa

### Dosen *(Bearer token)*
- `GET /api/dosen` — Daftar dosen (`?q=`, `?prodi=`, `?page=`, `?limit=`)
- `POST /api/dosen` — Tambah dosen
- `GET /api/dosen/:id` — Detail dosen
- `PUT /api/dosen/:id` — Update dosen
- `DELETE /api/dosen/:id` — Soft delete dosen

## Pengujian

```bash
npm run build
npm run test:e2e
```
