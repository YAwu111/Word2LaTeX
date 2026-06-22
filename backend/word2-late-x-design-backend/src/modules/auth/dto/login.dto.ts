import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: '用户名 / 邮箱 / 手机号',
    example: 'word2latex_user',
  })
  @IsString({ message: '账号格式不正确' })
  @IsNotEmpty({ message: '请输入用户名、邮箱或手机号' })
  account: string;

  @ApiProperty({ example: 'password123' })
  @IsString({ message: '密码格式不正确' })
  @IsNotEmpty({ message: '请输入密码' })
  @MinLength(7, { message: '密码需大于 6 位' })
  password: string;
}
