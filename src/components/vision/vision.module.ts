import { Module } from '@nestjs/common';
import { VisionHandler } from './vision.handler';
import { GeminiService } from './vision.service';
import { LoggerService } from '../ultils/logger-service';
import { VisionController } from './vision.controller';

@Module({
    providers: [
        VisionHandler,
        GeminiService,
        LoggerService
    ],
    controllers: [VisionController]
})
export class VisionModule {}