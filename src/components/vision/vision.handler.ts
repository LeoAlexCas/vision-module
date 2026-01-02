import { Injectable } from "@nestjs/common";
import { GeminiService } from "./vision.service";
import { VisionDto } from "./dto/vision.dto";

@Injectable()
export class VisionHandler {
    constructor(
        private readonly _visionService: GeminiService
    ) {}

    public async generateVision(body: VisionDto) {
        return await this._visionService.generateFukaPrompt(body.base64, body.mime, body.fileType);
    };
};