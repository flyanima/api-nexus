import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ApiRegistryModule } from './api-registry/api-registry.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { ApiVersionsModule } from './api-versions/api-versions.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ApiRegistryModule, 
    AuthModule, 
    UsersModule, 
    PrismaModule, 
    ApiVersionsModule, 
    MonitoringModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
