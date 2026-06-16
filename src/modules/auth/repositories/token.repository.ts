import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository, DeleteResult } from 'typeorm';
import { BlockedToken } from '../entities/token.entity';

@Injectable()
export class TokenRepository {
  constructor(
    @InjectRepository(BlockedToken)
    private tokenRepository: Repository<BlockedToken>,
  ) {}

  create(createTokenData: {
    jti: string;
    expiresAt: Date;
  }): Promise<BlockedToken> {
    return this.tokenRepository.save(createTokenData);
  }

  findOne(
    filter: FindOptionsWhere<BlockedToken>,
  ): Promise<BlockedToken | null> {
    return this.tokenRepository.findOneBy(filter);
  }

  findById(id: string): Promise<BlockedToken | null> {
    return this.tokenRepository.findOneBy({ id });
  }

  async remove(filter: FindOptionsWhere<BlockedToken>): Promise<DeleteResult> {
    return await this.tokenRepository.delete(filter);
  }
}
