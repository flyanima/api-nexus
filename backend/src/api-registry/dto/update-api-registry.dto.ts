import { PartialType } from '@nestjs/mapped-types';
import { CreateApiRegistryDto } from './create-api-registry.dto';

export class UpdateApiRegistryDto extends PartialType(CreateApiRegistryDto) {}
