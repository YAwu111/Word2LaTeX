import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^1[3-9]\d{9}$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email?.trim() || null;
    const phone = dto.phone?.trim() || null;

    if (!email && !phone) {
      throw new BadRequestException('请至少填写邮箱或手机号其中一项');
    }

    const user = await this.usersService.create({
      username: dto.username,
      email,
      phone,
      password: dto.password,
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const account = dto.account.trim();
    const user = await this.findUserByAccount(account);

    if (!user) {
      throw new UnauthorizedException('账号或密码错误');
    }

    const passwordMatched = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordMatched) {
      throw new UnauthorizedException('账号或密码错误');
    }

    return this.buildAuthResponse(user);
  }

  getProfile(user: { id: string; username: string }) {
    return this.usersService
      .findByCredentials(user.id, user.username)
      .then((found) => {
        if (!found) {
          throw new UnauthorizedException('用户不存在或登录已失效');
        }
        return this.usersService.toPublicProfile(found);
      });
  }

  private async findUserByAccount(account: string) {
    if (EMAIL_PATTERN.test(account)) {
      return this.usersService.findByEmail(account);
    }

    if (PHONE_PATTERN.test(account)) {
      return this.usersService.findByPhone(account);
    }

    if (USERNAME_PATTERN.test(account)) {
      return this.usersService.findByUsername(account);
    }

    throw new BadRequestException('账号格式不正确');
  }

  private buildAuthResponse(user: {
    id: string;
    username: string;
    email: string | null;
    phone: string | null;
    registeredAt: Date;
  }) {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
    };

    const expiresIn =
      this.configService.get<string>('jwt.expiresIn', { infer: true }) ?? '7d';

    return {
      token: {
        accessToken: this.jwtService.sign(payload),
        tokenType: 'Bearer',
        expiresIn,
      },
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        registeredAt: user.registeredAt,
      },
    };
  }
}
