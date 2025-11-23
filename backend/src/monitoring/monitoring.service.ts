import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);

  constructor(private prisma: PrismaService) {}

  // Run health checks every 5 minutes
  @Cron(CronExpression.EVERY_5_MINUTES)
  async runHealthChecks() {
    this.logger.log('Running scheduled health checks...');
    const apis = await this.prisma.api.findMany({
      where: { status: 'ACTIVE', baseUrl: { not: null } },
    });

    for (const api of apis) {
      await this.checkApiHealth(api.id, api.baseUrl!);
    }
  }

  async checkApiHealth(apiId: string, baseUrl: string) {
    const startTime = Date.now();
    let status = 0;
    let success = false;

    try {
      const response = await axios.get(baseUrl, { timeout: 5000 });
      status = response.status;
      success = status >= 200 && status < 300;
    } catch (error: any) {
      status = error.response?.status || 0;
      success = false;
    }

    const latency = Date.now() - startTime;

    await this.prisma.healthCheckLog.create({
      data: {
        apiId,
        status,
        latency,
        success,
      },
    });

    this.logger.log(`Health check for API ${apiId}: ${success ? 'SUCCESS' : 'FAILED'} (${latency}ms)`);
  }

  async getHealthStats(apiId: string, hours: number = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const logs = await this.prisma.healthCheckLog.findMany({
      where: {
        apiId,
        createdAt: { gte: since },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = logs.length;
    const successful = logs.filter(l => l.success).length;
    const avgLatency = total > 0 
      ? Math.round(logs.reduce((sum, l) => sum + l.latency, 0) / total)
      : 0;

    return {
      total,
      successful,
      failed: total - successful,
      successRate: total > 0 ? ((successful / total) * 100).toFixed(2) : '0',
      avgLatency,
      recentLogs: logs.slice(0, 10),
    };
  }

  async getAllApisHealth() {
    const apis = await this.prisma.api.findMany({
      include: {
        healthLogs: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return apis.map(api => ({
      id: api.id,
      name: api.name,
      lastCheck: api.healthLogs[0]?.createdAt || null,
      lastStatus: api.healthLogs[0]?.success ? 'UP' : 'DOWN',
      lastLatency: api.healthLogs[0]?.latency || 0,
    }));
  }
}
