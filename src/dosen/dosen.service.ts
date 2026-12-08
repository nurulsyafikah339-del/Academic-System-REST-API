import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dosen } from '../entities/dosen.entity';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { paginateAcademicQuery } from '../common/helpers/pagination.helper';
import { CreateDosenDto } from './dto/create-dosen.dto';
import { UpdateDosenDto } from './dto/update-dosen.dto';

@Injectable()
export class DosenService {
  constructor(
    @InjectRepository(Dosen)
    private readonly repo: Repository<Dosen>,
  ) {}

  async findAll(query: PaginationQueryDto) {
    const qb = this.repo.createQueryBuilder('d');
    const result = await paginateAcademicQuery(
      qb,
      'd',
      ['nidn', 'nip', 'nama', 'prodi', 'email'],
      query,
    );
    return {
      status: 'success',
      ...result,
    };
  }

  async findOne(id: number) {
    const dosen = await this.repo.findOne({ where: { id } });
    if (!dosen) {
      throw new NotFoundException(`Dosen dengan ID ${id} tidak ditemukan`);
    }
    return {
      status: 'success',
      data: dosen,
    };
  }

  async create(dto: CreateDosenDto) {
    const nidn = dto.nidn.trim();
    const existing = await this.repo.findOne({ where: { nidn } });
    if (existing) {
      throw new ConflictException(`NIDN ${nidn} sudah terdaftar`);
    }

    const dosen = this.repo.create({
      nidn,
      nip: dto.nip?.trim() || null,
      nama: dto.nama.trim(),
      prodi: dto.prodi.trim(),
      email: dto.email?.trim() || null,
      no_hp: dto.no_hp?.trim() || null,
      jabatan: dto.jabatan?.trim() || null,
    });

    const saved = await this.repo.save(dosen);
    return {
      status: 'success',
      message: 'Data dosen berhasil ditambahkan',
      data: saved,
    };
  }

  async update(id: number, dto: UpdateDosenDto) {
    const dosen = await this.repo.findOne({ where: { id } });
    if (!dosen) {
      throw new NotFoundException(`Dosen dengan ID ${id} tidak ditemukan`);
    }

    if (dto.nidn !== undefined) {
      const nidn = dto.nidn.trim();
      if (nidn !== dosen.nidn) {
        const duplicate = await this.repo.findOne({ where: { nidn } });
        if (duplicate) {
          throw new ConflictException(`NIDN ${nidn} sudah terdaftar`);
        }
      }
      dosen.nidn = nidn;
    }

    if (dto.nip !== undefined) dosen.nip = dto.nip?.trim() || null;
    if (dto.nama !== undefined) dosen.nama = dto.nama.trim();
    if (dto.prodi !== undefined) dosen.prodi = dto.prodi.trim();
    if (dto.email !== undefined) dosen.email = dto.email?.trim() || null;
    if (dto.no_hp !== undefined) dosen.no_hp = dto.no_hp?.trim() || null;
    if (dto.jabatan !== undefined) dosen.jabatan = dto.jabatan?.trim() || null;

    const saved = await this.repo.save(dosen);
    return {
      status: 'success',
      message: 'Data dosen berhasil diperbarui',
      data: saved,
    };
  }

  async remove(id: number) {
    const dosen = await this.repo.findOne({ where: { id } });
    if (!dosen) {
      throw new NotFoundException(`Dosen dengan ID ${id} tidak ditemukan`);
    }

    await this.repo.softDelete(id);
    return {
      status: 'success',
      message: `Data dosen ${dosen.nama} berhasil dihapus (soft delete)`,
    };
  }
}
