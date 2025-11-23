import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateApiVersionDto {
  @IsString()
  @IsNotEmpty()
  version: string;

  @IsString()
  @IsNotEmpty()
  spec: string; // JSON or YAML string

  @IsUUID()
  @IsNotEmpty()
  apiId: string;
}
