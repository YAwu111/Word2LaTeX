import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const PHONE_PATTERN = /^1[3-9]\d{9}$/;

export class RegisterDto {
  @ApiProperty({ example: 'word2latex_user' })
  @IsString({ message: '用户名格式不正确' })
  @Matches(USERNAME_PATTERN, {
    message: '用户名需为 3-20 位字母、数字或下划线',
  })
  username: string;

  @ApiPropertyOptional({ example: 'user@example.com' })
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string;

  @ApiPropertyOptional({ example: '13800138000' })
  @IsOptional()
  @Matches(PHONE_PATTERN, {
    message: '手机号格式不正确，请输入 11 位中国大陆手机号',
  })
  phone?: string;

  @ApiProperty({ example: 'password123' })
  @IsString({ message: '密码格式不正确' })
  @MinLength(7, { message: '密码需大于 6 位' })
  @MaxLength(128, { message: '密码过长' })
  password: string;
}
