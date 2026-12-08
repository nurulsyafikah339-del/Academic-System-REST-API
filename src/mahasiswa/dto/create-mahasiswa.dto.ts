import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMahasiswaDto {
  @IsNotEmpty({ message: 'NIM wajib diisi' })
  @IsString()
  nim: string;

  @IsNotEmpty({ message: 'Nama mahasiswa wajib diisi' })
  @IsString()
  nama: string;

  @IsNotEmpty({ message: 'Program studi wajib diisi' })
  @IsString()
  prodi: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Angkatan harus berupa angka' })
  @Min(1990)
  @Max(2100)
  angkatan?: number;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsOptional()
  @IsString()
  alamat?: string;
}
