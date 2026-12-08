import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDosenDto {
  @IsNotEmpty({ message: 'NIDN wajib diisi' })
  @IsString()
  nidn: string;

  @IsOptional()
  @IsString()
  nip?: string;

  @IsNotEmpty({ message: 'Nama dosen wajib diisi' })
  @IsString()
  nama: string;

  @IsNotEmpty({ message: 'Program studi wajib diisi' })
  @IsString()
  prodi: string;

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
