import { Injectable } from '@nestjs/common';
import { UserRepository } from '../user/user.repository';
import { CreateUser } from '../../shared/dtos/user.dto';

@Injectable()
export class AuthService {
  constructor(private userRepository: UserRepository) {}

  createUser(createUserData: CreateUser) {
    return this.userRepository.create(createUserData);
  }
}
