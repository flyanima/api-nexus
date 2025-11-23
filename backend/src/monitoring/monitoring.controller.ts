import { Controller, Get, Param, Query } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';

@Controller('monitoring')
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('health/:apiId')
  async getApiHealth(
    @Param('apiId') apiId: string,
    @Query('hours') hours?: string,
  ) {
    const hoursNum = hours ? parseInt(hours, 10) : 24;
    return this.monitoringService.getHealthStats(apiId, hoursNum);
  }

  @Get('health')
  async getAllHealth() {
    return this.monitoringService.getAllApisHealth();
  }

  @Get('check/:apiId')
  async triggerHealthCheck(@Param('apiId') apiId: string) {
    const api = await this.monitoringService['prisma'].api.findUnique({
      where: { id: apiId },
    });
    
    if (!api || !api.baseUrl) {
      return { error: 'API not found or no baseUrl configured' };
    }

    await this.monitoringService.checkApiHealth(apiId, api.baseUrl);
    return { message: 'Health check triggered' };
  }
}
