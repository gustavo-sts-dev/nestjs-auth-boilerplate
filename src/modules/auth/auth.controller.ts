import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { CreateUserDto, LoginUserDto } from '../../shared/dtos/user.dto';
import { cookieConfig } from '@/configs/cookie.config';
import { RefreshGuard } from './guards/refresh-guard/refresh.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Throttle({
    default: { ttl: 60000, limit: 5 },
  })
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

  @Throttle({
    default: { ttl: 60000, limit: 10 },
  })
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

  @UseGuards(RefreshGuard)
  @Get('logout')
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    if (!req.user.tokenJti) throw new UnauthorizedException('Não autenticado.');

    await this.authService.logout(req.user.tokenJti);

    res
      .clearCookie('accessToken', { path: '/' })
      .clearCookie('refreshToken', { path: '/auth' });
    return { message: 'Success.' };
  }

  @UseGuards(RefreshGuard)
  @Get('refresh')
  async refreshToken(
    @Res({ passthrough: true }) res: FastifyReply,
    @Req() req: FastifyRequest,
  ) {
    if (!req.user.id) throw new UnauthorizedException('Não autenticado.');
    const { user, tokens } = await this.authService.refreshToken(
      req.user.id,
      req.user.tokenJti as string,
    );

    res
      .status(200)
      .setCookie('accessToken', tokens.accessToken, cookieConfig('access'))
      .setCookie('refreshToken', tokens.refreshToken, cookieConfig('refresh'));
    return user;
  }
}
