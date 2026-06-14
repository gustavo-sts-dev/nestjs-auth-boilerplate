import { Body, Controller, Post, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { FastifyReply } from 'fastify';
import { CreateUserDto, LoginUserDto } from '../../shared/dtos/user.dto';
import { cookieConfig } from '@/configs/cookie.config';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  async signup(
    @Res({ passthrough: true }) res: FastifyReply,
    @Body() body: CreateUserDto,
  ) {
    const { user, tokens } = await this.authService.signup(body);
    res
      .status(201)
      .setCookie('accessToken', tokens.accessToken, cookieConfig('access'))
      .setCookie('refreshToken', tokens.refreshToken, cookieConfig('refresh'));
    return user;
  }

  @Post('login')
  async login(
    @Res({ passthrough: true }) res: FastifyReply,
    @Body() body: LoginUserDto,
  ) {
    const { user, tokens } = await this.authService.login(body);
    res
      .status(200)
      .setCookie('accessToken', tokens.accessToken, cookieConfig('access'))
      .setCookie('refreshToken', tokens.refreshToken, cookieConfig('refresh'));
    return user;
  }
}
