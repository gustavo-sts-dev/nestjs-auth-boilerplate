import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, nullable: false, length: 50 })
  username!: string;

  @Column({ unique: true, nullable: false, length: 100 })
  email!: string;

  @Column({ nullable: false, length: 256 })
  password!: string;
}
