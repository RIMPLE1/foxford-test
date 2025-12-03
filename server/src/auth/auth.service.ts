import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDto } from './dto';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { compareSync } from 'bcrypt';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.findOne(dto.email);
    if (user) {
      throw new ConflictException(
        'Пользователь с таким email уже зарегистрирован',
      );
    }
    const createdUser = await this.usersService.create(dto);
    return this.generateTokens(createdUser);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findOne(dto.email).catch(() => {
      return null;
    });
    if (!user || !compareSync(dto.password, user.password)) {
      throw new UnauthorizedException('Не верный логин или пароль');
    }
    return this.generateTokens(user);
  }

  async refreshTokens(refreshToken: string) {
    const result = await this.jwtService.verifyAsync(refreshToken).catch(() => {
      return null;
    });
    if (!result) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const user = await this.usersService.findOne(result.id);
    return this.generateTokens(user);
  }

  private generateTokens(user: User) {
    const accessToken =
      'Bearer ' +
      this.jwtService.sign(
        {
          id: user.id,
          email: user.email,
        },
        { expiresIn: (process.env.JWT_EXP as `${number}`) || '5m' },
      );
    const refreshToken = this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
      },
      { expiresIn: '7d' },
    );
    return { accessToken, refreshToken };
  }
}
