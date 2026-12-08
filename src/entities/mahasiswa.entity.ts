import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('mahasiswa')
export class Mahasiswa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, unique: true })
  nim: string;

  @Column({ length: 150 })
  nama: string;

  @Column({ length: 120 })
  prodi: string;

  @Column({ type: 'integer', default: 2024 })
  angkatan: number;

  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  no_hp: string | null;

  @Column({ type: 'text', nullable: true })
  alamat: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime', nullable: true })
  deleted_at: Date | null;
}
