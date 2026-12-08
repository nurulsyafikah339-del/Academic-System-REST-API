import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { RevokedToken } from './entities/revoked-token.entity';
import { Mahasiswa } from './entities/mahasiswa.entity';
import { Dosen } from './entities/dosen.entity';
import { AuthModule } from './auth/auth.module';
import { ProfileModule } from './profile/profile.module';
import { MahasiswaModule } from './mahasiswa/mahasiswa.module';
import { DosenModule } from './dosen/dosen.module';
import { SeedService } from './seed/seed.service';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'better-sqlite3',
        database: configService.get<string>('DB_PATH') || 'database.sqlite',
        entities: [User, RevokedToken, Mahasiswa, Dosen],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([User, Mahasiswa, Dosen]),
    AuthModule,
    ProfileModule,
    MahasiswaModule,
    DosenModule,
  ],
  controllers: [AppController],
  providers: [SeedService],
})
export class AppModule {}
