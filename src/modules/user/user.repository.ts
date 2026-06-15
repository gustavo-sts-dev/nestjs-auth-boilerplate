import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUser } from '../../shared/dtos/user.dto';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  create(createUserData: CreateUser): Promise<User> {
    return this.usersRepository.save(createUserData);
  }

  findOne(filter: FindOptionsWhere<User>): Promise<User | null> {
    return this.usersRepository.findOneBy(filter);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async remove(id: number): Promise<void> {
    await this.usersRepository.delete(id);
  }
}
