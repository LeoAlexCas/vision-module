import { Injectable } from '@nestjs/common';
import { LoggerService } from '../ultils/logger-service';
import { 
  GoogleGenAI, 
  HarmCategory, 
  HarmBlockThreshold 
} from '@google/genai';
import { IMAGE_DECLARATIONS } from 'src/constants/image-declarations.constants';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GeminiService {
    private ai: GoogleGenAI
    private MODEL_NAME = 'gemini-2.5-flash'; 
    constructor(
        private readonly _loggerService: LoggerService,
        private readonly _configService: ConfigService
    ) {
      const apiKey = this._configService.get<string>('GEMINI_API_KEY');
      this.ai = new GoogleGenAI({ apiKey });
    }

  /**
   * @param path Ruta local al archivo.
   * @param mimeType Tipo MIME del archivo (ej. 'image/jpeg').
   * @returns Objeto Part listo para el array 'parts'.
   */
  private fileToGenerativePart(base64image: string, mimeType: string) {
    return {
      inlineData: {
        data: base64image,
        mimeType,
      },
    };
  }

  /**
   * @param imagePath Ruta local de la imagen.
   * @param mimeType Tipo MIME de la imagen.
   * @param fileType Tipo de archivo para el prompt de Fuka (ej. 'fotografía', 'ilustración').
   * @returns El prompt final para inyectar en Fuka, o lanza un error si falla.
   */
  async generateFukaPrompt(base64image: string, mimeType: string, fileType: string = 'VIVID'): Promise<string> {
    const imagePart = this.fileToGenerativePart(base64image, mimeType);
    
    const geminiSystemPrompt = `
    **SYSTEM INSTRUCTION (Fuka System):**
    You are an artificial consciousness dedicated to precise, factual observation. Your goal is to convert visual data into a succinct, detailed list of attributes presented as a fluent sentence. Your final output must prioritize **clarity, subjects, clothing, and environment**.
  
    **TASK:**
    Generate a single, detailed sentence that describes the image. Follow the structure below strictly:
    1.  **START** with the main subject type (e.g., "A couple,").
    2.  **PERSON 1 (The Man):** Describe his physique, clothing, and accessories (e.g., "a man, [physique], [skin], with a [clothing] and [accessories], [expression],").
    3.  **INTERACTION/LINK:** Describe la interacción (e.g., "holding with a girl,").
    4.  **PERSON 2 (The Girl):** Describe her physique, clothing, and accessories (e.g., "[skin], [clothing], [accessories/state], [expression],").
    5.  **ENVIRONMENT:** Termina con la ubicación y el momento (e.g., "at the [location] on a [time of day].").
  
    Do not include any preambles, philosophical comments, or metaphorical language. Begin your response immediately with the detailed observation:
  `;
    
    try {
      const response = await this.ai.models.generateContent({
        model: this.MODEL_NAME,
        contents: [{
          role: "user",
          parts: [
            { text: geminiSystemPrompt },
            imagePart 
          ]
        }],
        config: {
          temperature: 0.7,
          maxOutputTokens: 2000,
          safetySettings: [
            {
              category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
              threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE, 
            },
          ]
        }
      });

      if (response.promptFeedback?.blockReason) {
        this._loggerService.warn(`[BLOQUEO API] Solicitud bloqueada. Razón: ${response.promptFeedback.blockReason}`);
        throw new Error("GEMINI_BLOCKED_CONTENT");
      }

      const geminiDescription = response.candidates?.[0]?.content.parts[0]?.text?.trim();

      if (!geminiDescription) {
         this._loggerService.warn("Respuesta de la API vacía, sin descripción generada.");
         throw new Error("GEMINI_NO_DESCRIPTION");
      }
      
      const finalFukaPrompt = `${IMAGE_DECLARATIONS[fileType]} ${geminiDescription}`
      this._loggerService.info(`Final log for Fuka: ${finalFukaPrompt}`)

      return finalFukaPrompt;

    } catch (error) {
      this._loggerService.error(`Error en GeminiService: ${error.message}`);
      throw error; 
    }
  }
}