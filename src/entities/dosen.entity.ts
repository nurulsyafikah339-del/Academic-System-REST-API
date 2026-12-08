import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

@Entity('dosen')
export class Dosen {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 30, unique: true })
  nidn: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  nip: string | null;

  @Column({ length: 150 })
  nama: string;

  @Column({ length: 120 })
  prodi: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  no_hp: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  jabatan: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime', nullable: true })
  deleted_at: Date | null;
}
