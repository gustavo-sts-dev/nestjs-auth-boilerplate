import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: number;

  @Column({ unique: true, nullable: false, length: 50 })
  username!: string;

  @Column({ unique: true, nullable: false, length: 100 })
  email!: string;

  @Column({ nullable: false, length: 256 })
  password!: string;
}
