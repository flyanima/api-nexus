import { Module } from '@nestjs/common';
import { ApiRegistryService } from './api-registry.service';
import { ApiRegistryController } from './api-registry.controller';

@Module({
  controllers: [ApiRegistryController],
  providers: [ApiRegistryService],
})
export class ApiRegistryModule {}
