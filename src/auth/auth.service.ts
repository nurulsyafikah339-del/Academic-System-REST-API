import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LessThan, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { User } from '../entities/user.entity';
import { RevokedToken } from '../entities/revoked-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface AuthenticatedRequestUser {
  id: number;
  name: string;
  email: string;
  role: string;
  jti?: string;
  exp?: number;
}

@Injectable()
export class AuthService {
  private readonly expiresInSeconds: number;

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(RevokedToken)
    private readonly revokedRepo: Repository<RevokedToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.expiresInSeconds = Number(
      this.configService.get<string>('JWT_EXPIRES_IN') || 3600,
    );
  }

  async register(dto: RegisterDto) {
    if (dto.password !== dto.password_confirmation) {
      throw new BadRequestException(
        'Konfirmasi password tidak cocok dengan password',
      );
    }

    const emailNormalized = dto.email.trim().toLowerCase();
    const existing = await this.userRepo.findOne({
      where: { email: emailNormalized },
    });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      name: dto.name.trim(),
      email: emailNormalized,
      password: hashedPassword,
      role: 'admin',
    });

    const saved = await this.userRepo.save(user);
    return this.buildAuthResponse(saved, 'Registrasi berhasil');
  }

  async login(dto: LoginDto) {
    const emailNormalized = dto.email.trim().toLowerCase();
    const user = await this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: emailNormalized })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return this.buildAuthResponse(user, 'Login berhasil');
  }

  async refreshToken(authUser: AuthenticatedRequestUser) {
    await this.revokeToken(authUser.jti, authUser.exp);
    const user = await this.userRepo.findOneByOrFail({ id: authUser.id });
    return this.buildAuthResponse(user, 'Token berhasil diperbarui');
  }

  async logout(authUser: AuthenticatedRequestUser) {
    await this.revokeToken(authUser.jti, authUser.exp);
    return {
      status: 'success',
      message: 'Logout berhasil. JWT token telah dinonaktifkan.',
    };
  }

  private async revokeToken(jti?: string, exp?: number) {
    if (!jti) return;
    await this.revokedRepo.delete({ expires_at: LessThan(new Date()) });

    const exists = await this.revokedRepo.findOne({ where: { jti } });
    if (!exists) {
      const expiresAt = exp
        ? new Date(exp * 1000)
        : new Date(Date.now() + this.expiresInSeconds * 1000);
      await this.revokedRepo.save(
        this.revokedRepo.create({ jti, expires_at: expiresAt }),
      );
    }
  }

  private buildAuthResponse(user: User, message: string) {
    const jti = randomUUID();
    const accessToken = this.jwtService.sign(
      { sub: user.id, email: user.email, jti },
      { expiresIn: this.expiresInSeconds },
    );

    return {
      status: 'success',
      message,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      access_token: accessToken,
      token_type: 'bearer',
      expires_in: this.expiresInSeconds,
    };
  }
}
