import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    return {
      status: 'success',
      data: user,
    };
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :id', { id: userId })
      .getOne();

    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    if (dto.name !== undefined) {
      const trimmed = dto.name.trim();
      if (!trimmed) {
        throw new BadRequestException('Nama tidak boleh kosong');
      }
      user.name = trimmed;
    }

    if (dto.email !== undefined) {
      const normalized = dto.email.trim().toLowerCase();
      if (normalized !== user.email) {
        const duplicate = await this.userRepo.findOne({
          where: { email: normalized },
        });
        if (duplicate) {
          throw new ConflictException('Email sudah digunakan akun lain');
        }
        user.email = normalized;
      }
    }

    if (dto.password) {
      if (!dto.current_password) {
        throw new BadRequestException('Password saat ini wajib diisi untuk mengganti password');
      }
      const match = await bcrypt.compare(dto.current_password, user.password);
      if (!match) {
        throw new BadRequestException('Password saat ini tidak sesuai');
      }
      if (dto.password !== dto.password_confirmation) {
        throw new BadRequestException('Konfirmasi password baru tidak cocok');
      }
      user.password = await bcrypt.hash(dto.password, 10);
    }

    await this.userRepo.save(user);
    const updated = await this.userRepo.findOneByOrFail({ id: user.id });

    return {
      status: 'success',
      message: 'Profil berhasil diperbarui',
      data: updated,
    };
  }
}
