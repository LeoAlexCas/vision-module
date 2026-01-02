import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { VisionHandler } from './vision.handler';
import { VisionDto } from './dto/vision.dto';

@Controller('vision')
export class VisionController {
    constructor(
        private readonly _visionHandler: VisionHandler
    ) {};

    @Post()
    @HttpCode(200)
    async generateVision(
        @Req() req: Request,
        @Body() body: VisionDto
    ) {
        return this._visionHandler.generateVision(body)
    }

}