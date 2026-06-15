import { TokenRepository } from './repositories/token.repository';
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { BlockedToken } from './entities/token.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([BlockedToken]), UserModule],
  controllers: [AuthController],
  providers: [TokenRepository, AuthService],
})
export class AuthModule {}
