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
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();

    const rawAcessToken = request.cookies['accessToken'] as string;

    const { valid, value } = request.unsignCookie(rawAcessToken);

    if (!value || !valid) throw new UnauthorizedException('Token inválido.');

    const accessToken = await jwtVerify(
      value,
      new TextEncoder().encode($env.JWT_ACCESS_SECRET),
      {
        algorithms: ['HS256'],
        issuer: $env.API_URL,
        audience: $env.ORIGIN,
      },
    );

    if (!accessToken.payload)
      throw new UnauthorizedException('Token inválido.');

    request.user = {
      id: accessToken.payload as unknown as string,
    };

    return true;
  }
}
