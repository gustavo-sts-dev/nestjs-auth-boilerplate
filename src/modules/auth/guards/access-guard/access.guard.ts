import { $env } from '@/configs/env.config';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { jwtVerify } from 'jose';

@Injectable()
export class AccessGuard implements CanActivate {
  JWT_SECRET!: Uint8Array;

  OnModuleInit() {
    this.JWT_SECRET = new TextEncoder().encode($env.JWT_ACCESS_SECRET);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const rawAcessToken = request.cookies['accessToken'] as string;

    if (!rawAcessToken)
      throw new UnauthorizedException('Token inválido ou não fornecido.');

    const { valid, value } = request.unsignCookie(rawAcessToken);

    if (!value || !valid) throw new UnauthorizedException('Token inválido.');

    const accessToken = await jwtVerify(value, this.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: $env.API_URL,
      audience: $env.ORIGIN,
    });

    if (!accessToken.payload)
      throw new UnauthorizedException('Token inválido.');

    request.user = {
      id: accessToken.payload.id as string,
    };

    return true;
  }
}
