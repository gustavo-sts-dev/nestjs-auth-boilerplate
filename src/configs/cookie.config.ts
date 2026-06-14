import { CookieSerializeOptions } from '@fastify/cookie';
import { $env } from './env.config';

export const cookieConfig = (
  type: 'access' | 'refresh',
): CookieSerializeOptions => {
  const IS_PRODUCTION = $env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: IS_PRODUCTION ? 'strict' : 'none',
    signed: true,
    path: type === 'access' ? '/' : '/auth/refresh',
    maxAge: type === 'access' ? 3600 : 604800,
  };
};
