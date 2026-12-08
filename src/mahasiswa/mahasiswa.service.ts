import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mahasiswa } from '../entities/mahasiswa.entity';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { paginateAcademicQuery } from '../common/helpers/pagination.helper';
import { CreateMahasiswaDto } from './dto/create-mahasiswa.dto';
import { UpdateMahasiswaDto } from './dto/update-mahasiswa.dto';

@Injectable()
export class MahasiswaService {
  constructor(
    @InjectRepository(Mahasiswa)
    private readonly repo: Repository<Mahasiswa>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    const qb = this.repo.createQueryBuilder('m');
    const result = await paginateAcademicQuery(
      qb,
      'm',
      ['nim', 'nama', 'prodi', 'email'],
      query,
    );
    return {
      status: 'success',
      ...result,
    };
  }

  async findOne(id: number) {
    const mahasiswa = await this.repo.findOne({ where: { id } });
    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan ID ${id} tidak ditemukan`);
    }
    return {
      status: 'success',
      data: mahasiswa,
    };
  }

  async create(dto: CreateMahasiswaDto) {
    const nim = dto.nim.trim();
    const existing = await this.repo.findOne({ where: { nim } });
    if (existing) {
      throw new ConflictException(`NIM ${nim} sudah terdaftar`);
    }

    const mahasiswa = this.repo.create({
      nim,
      nama: dto.nama.trim(),
      prodi: dto.prodi.trim(),
      angkatan: dto.angkatan ?? new Date().getFullYear(),
      email: dto.email?.trim() || null,
      no_hp: dto.no_hp?.trim() || null,
      alamat: dto.alamat?.trim() || null,
    });

    const saved = await this.repo.save(mahasiswa);
    return {
      status: 'success',
      message: 'Data mahasiswa berhasil ditambahkan',
      data: saved,
    };
  }

  async update(id: number, dto: UpdateMahasiswaDto) {
    const mahasiswa = await this.repo.findOne({ where: { id } });
    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan ID ${id} tidak ditemukan`);
    }

    if (dto.nim !== undefined) {
      const nim = dto.nim.trim();
      if (nim !== mahasiswa.nim) {
        const duplicate = await this.repo.findOne({ where: { nim } });
        if (duplicate) {
          throw new ConflictException(`NIM ${nim} sudah terdaftar`);
        }
      }
      mahasiswa.nim = nim;
    }

    if (dto.nama !== undefined) mahasiswa.nama = dto.nama.trim();
    if (dto.prodi !== undefined) mahasiswa.prodi = dto.prodi.trim();
    if (dto.angkatan !== undefined) mahasiswa.angkatan = dto.angkatan;
    if (dto.email !== undefined) mahasiswa.email = dto.email?.trim() || null;
    if (dto.no_hp !== undefined) mahasiswa.no_hp = dto.no_hp?.trim() || null;
    if (dto.alamat !== undefined) mahasiswa.alamat = dto.alamat?.trim() || null;

    const saved = await this.repo.save(mahasiswa);
    return {
      status: 'success',
      message: 'Data mahasiswa berhasil diperbarui',
      data: saved,
    };
  }

  async remove(id: number) {
    const mahasiswa = await this.repo.findOne({ where: { id } });
    if (!mahasiswa) {
      throw new NotFoundException(`Mahasiswa dengan ID ${id} tidak ditemukan`);
    }

    await this.repo.softDelete(id);
    return {
      status: 'success',
      message: `Data mahasiswa ${mahasiswa.nama} berhasil dihapus (soft delete)`,
    };
  }
}
