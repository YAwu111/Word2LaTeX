import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import appConfig from './config/app.config';
import deepseekConfig from './config/deepseek.config';
import { ConversionModule } from './modules/conversion/conversion.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, deepseekConfig],
      envFilePath: ['.env'],
    }),
    ConversionModule,
    HealthModule,
  ],
})
export class AppModule {}
