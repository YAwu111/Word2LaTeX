import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ConversionCallbackDto {
  @IsIn(['processing', 'completed', 'failed'])
  status: 'processing' | 'completed' | 'failed';

  @IsOptional()
  @IsString()
  @MaxLength(1024)
  latexPath?: string;

  @IsOptional()
  @IsString()
  latexContent?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  errorMessage?: string;
}
