import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('blocked_tokens')
export class BlockedToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', unique: true, nullable: false })
  jti!: string;

  @Column({ type: 'timestamp' })
  expiresAt!: Date;
}
