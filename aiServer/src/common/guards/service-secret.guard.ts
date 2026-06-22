import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class ServiceSecretGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const expected = this.configService.get<string>('app.serviceSecret', {
      infer: true,
    });
    const provided = request.header('x-service-secret');

    if (!expected || provided !== expected) {
      throw new UnauthorizedException('无效的服务密钥');
    }

    return true;
  }
}
