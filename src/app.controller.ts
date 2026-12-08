import { Controller, Get, Res } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Response } from 'express';
import { join } from 'path';
import { Repository } from 'typeorm';
import { Mahasiswa } from './entities/mahasiswa.entity';
import { Dosen } from './entities/dosen.entity';

const PUBLIC_DIR = join(process.cwd(), 'public');

@Controller()
export class AppController {
  constructor(
    @InjectRepository(Mahasiswa)
    private readonly mahasiswaRepo: Repository<Mahasiswa>,
    @InjectRepository(Dosen)
    private readonly dosenRepo: Repository<Dosen>,
  ) {}

  @Get('api/info')
  async getApiInfo() {
    const [totalMahasiswa, totalDosen] = await Promise.all([
      this.mahasiswaRepo.count(),
      this.dosenRepo.count(),
    ]);

    return {
      name: 'Academic Information System REST API',
      framework: 'NestJS v11',
      runtime: `Node.js ${process.version}`,
      env: process.env.NODE_ENV || 'development',
      auth: 'JWT Bearer (guard: jwt)',
      base_path: '/api',
      stats: {
        total_mahasiswa: totalMahasiswa,
        total_dosen: totalDosen,
      },
    };
  }

  @Get('/')
  serveHome(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'index.html'));
  }

  @Get('login')
  serveLogin(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'login.html'));
  }

  @Get('register')
  serveRegister(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'register.html'));
  }

  @Get('dashboard')
  serveDashboard(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'dashboard', 'index.html'));
  }

  @Get('dashboard/dosen')
  serveDashboardDosen(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'dashboard', 'dosen.html'));
  }

  @Get('dashboard/mahasiswa')
  serveDashboardMahasiswa(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'dashboard', 'mahasiswa.html'));
  }

  @Get('dashboard/profil')
  serveDashboardProfil(@Res() res: Response) {
    return res.sendFile(join(PUBLIC_DIR, 'dashboard', 'profil.html'));
  }
}
