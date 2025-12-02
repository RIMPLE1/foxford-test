import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LoginDto, RegisterDto } from './dto';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';
import { Public } from './decorators/public.decorator';

const REFRESH_TOKEN = 'refreshToken';

@ApiTags('Авторизация')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.register(dto);
    if (!tokens) {
      throw new BadRequestException(
        `Не получается зарегистрировать пользователя с данными ${JSON.stringify(
          dto,
        )}`,
      );
    }
    this.setRefreshTokenToCookies(res, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  @Get('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    this.deleteRefreshTokenFromCoocies(res);
    return true;
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.login(dto);
    if (!tokens) {
      throw new BadRequestException(
        `Не получается войти с данными ${JSON.stringify(dto)}`,
      );
    }
    this.setRefreshTokenToCookies(res, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  @Get('refresh-tokens')
  async refreshTokens(
    @Req() request: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = request.cookies[REFRESH_TOKEN];
    if (!refreshToken) {
      this.deleteRefreshTokenFromCoocies(res);
      throw new UnauthorizedException('Refresh token not passed');
    }
    const tokens = await this.authService
      .refreshTokens(refreshToken)
      .catch(() => {
        return null;
      });
    if (!tokens) {
      this.deleteRefreshTokenFromCoocies(res);
      throw new UnauthorizedException('Invalid refresh token');
    }
    this.setRefreshTokenToCookies(res, tokens.refreshToken);
    return { accessToken: tokens.accessToken };
  }

  setRefreshTokenToCookies(res: Response, refreshToken: string) {
    const expiresIn = new Date();

    expiresIn.setDate(expiresIn.getDate() + 7);

    res.cookie(REFRESH_TOKEN, refreshToken, {
      httpOnly: true,
      expires: expiresIn,
      secure: false,
      // lax if production
      sameSite: 'lax',
    });
  }
  private deleteRefreshTokenFromCoocies(res: Response) {
    res.clearCookie(REFRESH_TOKEN, {
      httpOnly: true,
      expires: new Date(0),
      secure: false,
      sameSite: 'lax',
    });
  }
}
