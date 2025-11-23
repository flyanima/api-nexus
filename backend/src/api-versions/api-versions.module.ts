import { Module } from '@nestjs/common';
import { ApiVersionsService } from './api-versions.service';
import { ApiVersionsController } from './api-versions.controller';

@Module({
  controllers: [ApiVersionsController],
  providers: [ApiVersionsService],
})
export class ApiVersionsModule {}
