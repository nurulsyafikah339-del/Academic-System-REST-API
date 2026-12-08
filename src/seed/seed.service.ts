import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { Dosen } from '../entities/dosen.entity';
import { Mahasiswa } from '../entities/mahasiswa.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Dosen)
    private readonly dosenRepo: Repository<Dosen>,
    @InjectRepository(Mahasiswa)
    private readonly mahasiswaRepo: Repository<Mahasiswa>,
  ) {}

  async onModuleInit() {
    await this.seedUsers();
    await this.seedDosen();
    await this.seedMahasiswa();
  }

  private async seedUsers() {
    const count = await this.userRepo.count();
    if (count > 0) return;

    const password = await bcrypt.hash('password', 10);
    await this.userRepo.save(
      this.userRepo.create({
        name: 'Admin Akademik',
        email: 'admin@example.com',
        password,
        role: 'admin',
      }),
    );
  }

  private async seedDosen() {
    const count = await this.dosenRepo.count({ withDeleted: true });
    if (count > 0) return;

    const sampleDosen = [
      {
        nidn: '0115089201',
        nip: '199208152020121004',
        nama: 'Muhammad Davi, S.Kom., M.Kom',
        prodi: 'Teknologi Rekayasa Komputer Jaringan',
        email: 'm.davi@akademik.ac.id',
        no_hp: '081265430001',
        jabatan: 'Lektor',
      },
      {
        nidn: '0012345679',
        nip: '198501012010011002',
        nama: 'Dr. Mutiara Salsabila, M.T.',
        prodi: 'Teknologi Rekayasa Multimedia',
        email: 'mutiara@akademik.ac.id',
        no_hp: '081265430002',
        jabatan: 'Lektor Kepala',
      },
      {
        nidn: '0024098803',
        nip: '198809242015041001',
        nama: 'Rizky Pratama, S.T., M.Cs.',
        prodi: 'Teknik Informatika',
        email: 'rizky.pratama@akademik.ac.id',
        no_hp: '081265430003',
        jabatan: 'Asisten Ahli',
      },
      {
        nidn: '0018059002',
        nip: '199005182018032001',
        nama: 'Nadia Rahmawati, S.Kom., M.T.',
        prodi: 'Teknik Informatika',
        email: 'nadia.r@akademik.ac.id',
        no_hp: '081265430004',
        jabatan: 'Lektor',
      },
      {
        nidn: '0007118604',
        nip: '198611072014041003',
        nama: 'Hendra Wijaya, S.Si., M.Kom.',
        prodi: 'Teknologi Rekayasa Multimedia',
        email: 'hendra.w@akademik.ac.id',
        no_hp: '081265430005',
        jabatan: 'Lektor',
      },
    ];

    await this.dosenRepo.save(sampleDosen.map((d) => this.dosenRepo.create(d)));
  }

  private async seedMahasiswa() {
    const count = await this.mahasiswaRepo.count({ withDeleted: true });
    if (count > 0) return;

    const sampleMahasiswa = [
      {
        nim: '2022573010001',
        nama: 'Ahmad Fauzan',
        prodi: 'Teknik Informatika',
        angkatan: 2022,
        email: 'ahmad.fauzan@mhs.ac.id',
        no_hp: '085277110001',
        alamat: 'Jl. Merdeka No. 12, Lhokseumawe',
      },
      {
        nim: '2022573010002',
        nama: 'Siti Aisyah Putri',
        prodi: 'Teknologi Rekayasa Komputer Jaringan',
        angkatan: 2022,
        email: 'siti.aisyah@mhs.ac.id',
        no_hp: '085277110002',
        alamat: 'Jl. Medan - Banda Aceh Km. 280',
      },
      {
        nim: '2023573010014',
        nama: 'Farhan Ramadhan',
        prodi: 'Teknologi Rekayasa Multimedia',
        angkatan: 2023,
        email: 'farhan.r@mhs.ac.id',
        no_hp: '085277110003',
        alamat: 'Jl. Darussalam No. 5',
      },
      {
        nim: '2023573010029',
        nama: 'Cut Nabila Safira',
        prodi: 'Teknik Informatika',
        angkatan: 2023,
        email: 'nabila.safira@mhs.ac.id',
        no_hp: '085277110004',
        alamat: 'Jl. T. Umar No. 41',
      },
      {
        nim: '2024573010008',
        nama: 'Dimas Aditya Putra',
        prodi: 'Teknologi Rekayasa Komputer Jaringan',
        angkatan: 2024,
        email: 'dimas.aditya@mhs.ac.id',
        no_hp: '085277110005',
        alamat: 'Jl. Samudera Baru No. 8',
      },
    ];

    await this.mahasiswaRepo.save(
      sampleMahasiswa.map((m) => this.mahasiswaRepo.create(m)),
    );
  }
}
