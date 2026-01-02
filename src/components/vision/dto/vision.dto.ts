import { IsEnum, IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export enum FileTypeEnum {
  PHOTO = 'PHOTO',
  VIVID = 'VIVID',
  IMAGE = 'IMAGE',
}

export enum MimeTypeEnum {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  WEBP = 'image/webp',
  HEIC = 'image/heic',
  HEIF = 'image/heif',
}

export class VisionDto {
  @Transform(({ value }) => value.trim())
  @IsString({ message: 'El campo userInput debe ser un string' })
  @MinLength(1, { message: 'El campo userInput no puede estar vacío' })
  base64: string;

  @IsEnum(MimeTypeEnum, {
    message: `El campo mime debe ser uno de los siguientes valores: ${Object.values(MimeTypeEnum).join(', ')}`,
  })
  mime: MimeTypeEnum;

  @IsEnum(FileTypeEnum, {
    message: `El campo fileType debe ser uno de los siguientes valores: ${Object.values(FileTypeEnum).join(', ')}`,
  })
  fileType: FileTypeEnum;
}
