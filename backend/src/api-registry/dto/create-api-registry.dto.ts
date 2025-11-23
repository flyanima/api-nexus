import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export enum ApiStatus {
  ACTIVE = 'ACTIVE',
  DEPRECATED = 'DEPRECATED',
  BETA = 'BETA',
}

export class CreateApiRegistryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUrl()
  @IsOptional()
  baseUrl?: string;

  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @IsEnum(ApiStatus)
  @IsOptional()
  status?: ApiStatus;
}
