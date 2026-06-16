import { $env } from '@/configs/env.config';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { jwtVerify } from 'jose';
import { TokenRepository } from '../../repositories/token.repository';

@Injectable()
export class RefreshGuard implements CanActivate {
  JWT_SECRET!: Uint8Array;

  constructor(private tokenRepository: TokenRepository) {}

  OnModuleInit() {
    this.JWT_SECRET = new TextEncoder().encode($env.JWT_REFRESH_SECRET);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const rawRefreshToken = request.cookies['refreshToken'] as string;

    if (!rawRefreshToken) throw new UnauthorizedException('Token inválido.');

    const { valid, value } = request.unsignCookie(rawRefreshToken);

    if (!value || !valid) throw new UnauthorizedException('Token inválido.');

    const refreshToken = await jwtVerify(value, this.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: $env.API_URL,
      audience: $env.ORIGIN,
    });

    if (!refreshToken.payload)
      throw new UnauthorizedException('Token inválido.');

    const token = await this.tokenRepository.findOne({
      jti: refreshToken.payload.jti,
    });

    if (token) throw new UnauthorizedException('Token inválido.');

    request.user = {
      id: refreshToken.payload.id as string,
      tokenJti: refreshToken.payload.jti,
    };

    return true;
  }
}
