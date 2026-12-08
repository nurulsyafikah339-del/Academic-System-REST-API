import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('revoked_tokens')
export class RevokedToken {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, unique: true })
  jti: string;

  @Column({ type: 'datetime' })
  expires_at: Date;

  @CreateDateColumn()
  revoked_at: Date;
}
