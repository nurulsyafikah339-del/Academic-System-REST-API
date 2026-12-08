import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateDosenDto {
  @IsOptional()
  @IsString()
  nidn?: string;

  @IsOptional()
  @IsString()
  nip?: string;

  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsString()
  prodi?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;

  @IsOptional()
  @IsString()
  no_hp?: string;

  @IsOptional()
  @IsString()
  jabatan?: string;
}
