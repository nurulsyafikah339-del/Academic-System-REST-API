import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateMahasiswaDto {
  @IsOptional()
  @IsString()
  nim?: string;

  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsString()
  prodi?: string;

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
