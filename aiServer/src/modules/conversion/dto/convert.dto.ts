import { IsNotEmpty, IsString, IsUrl, MaxLength } from 'class-validator';

export class ConvertDocumentDto {
  @IsString()
  @IsNotEmpty()
  documentId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1024)
  storagePath: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  originalName: string;

  @IsUrl({ require_tld: false })
  @IsNotEmpty()
  callbackUrl: string;
}

export class ConversionCallbackDto {
  status: 'processing' | 'completed' | 'failed';
  latexPath?: string;
  errorMessage?: string;
}
