import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { CreateApiRegistryDto } from './dto/create-api-registry.dto';
import { UpdateApiRegistryDto } from './dto/update-api-registry.dto';
import { ExportDataDto } from './dto/export-data.dto';
import { ImportResultDto } from './dto/import-result.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ApiStatus } from '@prisma/client';
import { parse } from 'csv-parse/sync';

@Injectable()
export class ApiRegistryService {
  constructor(private prisma: PrismaService) {}

  create(createApiRegistryDto: CreateApiRegistryDto, ownerId: string) {
    return this.prisma.api.create({
      data: {
        ...createApiRegistryDto,
        status: createApiRegistryDto.status as ApiStatus,
        ownerId,
      },
    });
  }

  findAll() {
    return this.prisma.api.findMany({
      include: { owner: { select: { id: true, name: true, email: true } } },
    });
  }

  findOne(id: string) {
    return this.prisma.api.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        versions: true,
      },
    });
  }

  update(id: string, updateApiRegistryDto: UpdateApiRegistryDto) {
    return this.prisma.api.update({
      where: { id },
      data: {
        ...updateApiRegistryDto,
        status: updateApiRegistryDto.status as ApiStatus,
      },
    });
  }

  remove(id: string) {
    return this.prisma.api.delete({
      where: { id },
    });
  }

  /**
   * 导出 API 数据
   * @param userId 当前用户 ID
   * @param isAdmin 是否为管理员
   * @param exportAll 是否导出全部（仅管理员）
   */
  async exportApis(
    userId: string,
    isAdmin: boolean,
    exportAll: boolean,
  ): Promise<ExportDataDto> {
    // 1. 权限检查
    if (exportAll && !isAdmin) {
      throw new ForbiddenException('Only admins can export all APIs');
    }

    // 2. 查询数据
    const whereClause = exportAll ? {} : { ownerId: userId };
    const apis = await this.prisma.api.findMany({
      where: whereClause,
      include: {
        owner: { select: { id: true, email: true, name: true } },
        versions: { orderBy: { createdAt: 'desc' } },
      },
    });

    // 3. 获取导出用户信息
    const exportUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    if (!exportUser) {
      throw new ForbiddenException('User not found');
    }

    // 4. 构建导出数据
    const exportData: ExportDataDto = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      exportedBy: {
        id: exportUser.id,
        email: exportUser.email,
        name: exportUser.name,
      },
      apis: apis.map((api) => ({
        id: api.id,
        name: api.name,
        description: api.description,
        baseUrl: api.baseUrl,
        apiKey: api.apiKey, // 完整导出
        status: api.status,
        owner: {
          id: api.owner.id,
          email: api.owner.email,
          name: api.owner.name,
        },
        versions: api.versions.map((v) => ({
          version: v.version,
          spec: v.spec,
          createdAt: v.createdAt.toISOString(),
        })),
        createdAt: api.createdAt.toISOString(),
        updatedAt: api.updatedAt.toISOString(),
      })),
      metadata: {
        totalApis: apis.length,
        totalVersions: apis.reduce((sum, api) => sum + api.versions.length, 0),
      },
    };

    return exportData;
  }

  /**
   * 导入 API 数据
   * @param userId 当前用户 ID
   * @param fileContent 文件内容（JSON 或 CSV 字符串）
   * @param mimeType 文件 MIME 类型
   */
  async importApis(
    userId: string,
    fileContent: string,
    mimeType: string = 'application/json',
  ): Promise<ImportResultDto> {
    const result: ImportResultDto = {
      success: false,
      message: '',
      imported: 0,
      skipped: 0,
      failed: 0,
      details: {
        imported: [],
        skipped: [],
        failed: [],
      },
    };

    try {
      let apisToImport: any[];

      // 1. 根据文件类型解析数据
      if (mimeType === 'text/csv') {
        // CSV 格式
        apisToImport = this.parseCSV(fileContent);
      } else {
        // JSON 格式
        let importData: ExportDataDto;
        try {
          importData = JSON.parse(fileContent);
        } catch (error) {
          throw new BadRequestException('Invalid JSON format');
        }

        // 验证格式版本
        if (!importData.version || importData.version !== '1.0.0') {
          throw new BadRequestException('Unsupported export format version');
        }

        // 验证数据结构
        if (!importData.apis || !Array.isArray(importData.apis)) {
          throw new BadRequestException('Invalid export data structure');
        }

        apisToImport = importData.apis;
      }

      // 2. 逐个导入 API
      for (const apiData of apisToImport) {
        try {
          // 4.1 检查 API KEY 是否已存在
          const existingApi = await this.prisma.api.findUnique({
            where: { apiKey: apiData.apiKey },
          });

          if (existingApi) {
            result.skipped++;
            result.details.skipped.push({
              name: apiData.name,
              reason: 'API KEY 已存在',
            });
            continue;
          }

          // 4.2 创建 API（使用事务）
          await this.prisma.$transaction(async (tx) => {
            // 创建 API
            const newApi = await tx.api.create({
              data: {
                name: apiData.name,
                description: apiData.description,
                baseUrl: apiData.baseUrl,
                apiKey: apiData.apiKey,
                status: apiData.status as ApiStatus,
                ownerId: userId, // 使用当前登录用户作为所有者
              },
            });

            // 创建版本
            if (apiData.versions && apiData.versions.length > 0) {
              await tx.apiVersion.createMany({
                data: apiData.versions.map((v) => ({
                  version: v.version,
                  spec: v.spec,
                  apiId: newApi.id,
                })),
              });
            }
          });

          result.imported++;
          result.details.imported.push(apiData.name);
        } catch (error) {
          result.failed++;
          result.details.failed.push({
            name: apiData.name,
            error: error.message || 'Unknown error',
          });
        }
      }

      // 5. 生成结果消息
      result.success = result.failed === 0;
      result.message = `导入完成：${result.imported} 个成功，${result.skipped} 个跳过，${result.failed} 个失败`;

      return result;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`导入失败：${error.message}`);
    }
  }

  /**
   * 将导出数据转换为 CSV 格式
   * @param exportData 导出数据
   */
  convertToCSV(exportData: ExportDataDto): string {
    // CSV 表头
    const headers = [
      'ID',
      'Name',
      'Description',
      'Base URL',
      'API KEY',
      'Status',
      'Latest Version',
      'Owner Email',
      'Created At',
      'Updated At',
    ];

    // CSV 行数据
    const rows = exportData.apis.map((api) => {
      // 获取最新版本号（如果有版本）
      const latestVersion =
        api.versions && api.versions.length > 0
          ? api.versions[0].version
          : '';

      // 获取所有者邮箱
      const ownerEmail = api.owner ? api.owner.email : '';

      return [
        this.escapeCSV(api.id || ''),
        this.escapeCSV(api.name),
        this.escapeCSV(api.description || ''),
        this.escapeCSV(api.baseUrl || ''),
        this.maskApiKey(api.apiKey), // 脱敏显示
        api.status,
        this.escapeCSV(latestVersion),
        this.escapeCSV(ownerEmail),
        api.createdAt,
        api.updatedAt,
      ];
    });

    // 组合成 CSV 字符串
    const csvLines = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ];

    return csvLines.join('\n');
  }

  /**
   * 转义 CSV 字段（处理逗号、引号、换行符）
   */
  private escapeCSV(value: string): string {
    if (!value) return '';

    // 如果包含逗号、引号或换行符，需要用引号包裹
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      // 引号需要转义为两个引号
      return `"${value.replace(/"/g, '""')}"`;
    }

    return value;
  }

  /**
   * 脱敏显示 API KEY
   */
  private maskApiKey(apiKey: string): string {
    if (!apiKey || apiKey.length < 12) {
      return '****';
    }

    // 显示前6位和后4位，中间用 **** 代替
    const prefix = apiKey.substring(0, 6);
    const suffix = apiKey.substring(apiKey.length - 4);
    return `${prefix}****${suffix}`;
  }

  /**
   * 解析 CSV 文件内容
   * @param csvContent CSV 文件内容
   * @returns 解析后的 API 对象数组
   */
  parseCSV(csvContent: string): any[] {
    try {
      // 使用 csv-parse 解析 CSV
      const records = parse(csvContent, {
        columns: true, // 第一行作为表头
        skip_empty_lines: true,
        trim: true,
      });

      // 验证和转换数据
      const apis = records.map((record: any, index: number) => {
        // 验证必需字段
        if (!record.Name || !record['API KEY']) {
          throw new BadRequestException(
            `Row ${index + 2}: Name and API KEY are required`,
          );
        }

        // 验证 Status 字段
        const status = record.Status?.toUpperCase();
        if (
          status &&
          !['ACTIVE', 'DEPRECATED', 'BETA'].includes(status)
        ) {
          throw new BadRequestException(
            `Row ${index + 2}: Status must be ACTIVE, DEPRECATED, or BETA`,
          );
        }

        // 验证 Base URL（如果提供）
        if (record['Base URL'] && record['Base URL'].trim()) {
          try {
            new URL(record['Base URL']);
          } catch {
            throw new BadRequestException(
              `Row ${index + 2}: Invalid Base URL format`,
            );
          }
        }

        return {
          name: record.Name,
          description: record.Description || null,
          baseUrl: record['Base URL'] || null,
          apiKey: record['API KEY'],
          status: (status as ApiStatus) || 'ACTIVE',
        };
      });

      return apis;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Failed to parse CSV: ${error.message}`,
      );
    }
  }
}
