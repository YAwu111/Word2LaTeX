import { ApiProperty } from '@nestjs/swagger';

export class AuthTokenDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  tokenType: string;

  @ApiProperty()
  expiresIn: string;
}

export class AuthUserDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  username: string;

  @ApiProperty({ nullable: true })
  email: string | null;

  @ApiProperty({ nullable: true })
  phone: string | null;

  @ApiProperty({ description: '注册时间' })
  registeredAt: Date;
}

export class AuthResponseDto {
  @ApiProperty({ type: AuthTokenDto })
  token: AuthTokenDto;

  @ApiProperty({ type: AuthUserDto })
  user: AuthUserDto;
}
