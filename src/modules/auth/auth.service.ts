import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../user/user.repository';
import { CreateUser, LoginUser } from '../../shared/dtos/user.dto';
import { $env } from '@/configs/env.config';
import { JWTPayload, SignJWT } from 'jose';
import { randomUUID } from 'node:crypto';
import { hash, verify } from 'argon2';
import { TokenRepository } from './repositories/token.repository';

@Injectable()
export class AuthService {
  constructor(
    private userRepository: UserRepository,
    private tokenRepository: TokenRepository,
  ) {}

  async generateToken(type: 'access' | 'refresh', payload: JWTPayload) {
    const EXPIRES_AT =
      type == 'access' ? $env.JWT_ACCESS_EXPIRES : $env.JWT_REFRESH_EXPIRES;
    const SECRET = new TextEncoder().encode(
      type == 'access' ? $env.JWT_ACCESS_SECRET : $env.JWT_REFRESH_SECRET,
    );

    const token = await new SignJWT(payload)
      .setProtectedHeader({
        alg: 'HS256',
      })
      .setIssuer($env.API_URL)
      .setIssuedAt()
      .setAudience($env.ORIGIN)
      .setJti(randomUUID())
      .setExpirationTime(EXPIRES_AT)
      .sign(SECRET);

    return token;
  }

  async signup(createUserData: CreateUser) {
    const { password: rawPassword, ...readyCreateUserData } = createUserData;

    const hashedPassword = await hash(rawPassword, {
      parallelism: 1,
      timeCost: 3,
      memoryCost: 32768,
    });

    const user = await this.userRepository.create({
      password: hashedPassword,
      ...readyCreateUserData,
    });

    if (!user) throw new UnauthorizedException('Erro ao criar conta.');

    const [accessToken, refreshToken] = await Promise.all([
      this.generateToken('access', { id: user.id }),
      this.generateToken('refresh', { id: user.id }),
    ]);

    const { password, id, ...spreadUser } = user;

    return {
      user: spreadUser,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async login(loginUserData: LoginUser) {
    const user = await this.userRepository.findOne({
      email: loginUserData.email,
    });

    if (!user) throw new UnauthorizedException('Credenciais inválidas.');

    const { password, id, ...spreadUser } = user;

    const isCorrectPassword = await verify(password, loginUserData.password);

    if (!isCorrectPassword)
      throw new UnauthorizedException('Credenciais inválidas.');

    const [accessToken, refreshToken] = await Promise.all([
      this.generateToken('access', { id: user.id }),
      this.generateToken('refresh', { id: user.id }),
    ]);

    return {
      user: spreadUser,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  async logout(tokenJti: string) {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 7);

    return this.tokenRepository.create({
      jti: tokenJti,
      expiresAt: expirationDate,
    });
  }
}
