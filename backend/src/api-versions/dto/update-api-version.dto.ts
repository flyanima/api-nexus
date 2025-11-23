import { PartialType } from '@nestjs/mapped-types';
import { CreateApiVersionDto } from './create-api-version.dto';

export class UpdateApiVersionDto extends PartialType(CreateApiVersionDto) {}
