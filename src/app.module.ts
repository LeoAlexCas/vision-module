import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { VALIDATION_SCHEMA } from './core/env.validation';
import { VisionModule } from './components/vision/vision.module';

@Module({
  imports: [
    VisionModule,
    ConfigModule.forRoot({
      isGlobal: true, // disponible en todos los módulos
      envFilePath: '.env', // puedes usar múltiples archivos si quieres
      validationSchema: VALIDATION_SCHEMA
    }),

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
