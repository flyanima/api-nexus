import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Res,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Header,
} from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiRegistryService } from './api-registry.service';
import { CreateApiRegistryDto } from './dto/create-api-registry.dto';
import { UpdateApiRegistryDto } from './dto/update-api-registry.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('apis')
export class ApiRegistryController {
  constructor(private readonly apiRegistryService: ApiRegistryService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Body() createApiRegistryDto: CreateApiRegistryDto, @Request() req) {
    return this.apiRegistryService.create(createApiRegistryDto, req.user.userId);
  }

  @Get()
  findAll() {
    return this.apiRegistryService.findAll();
  }

  /**
   * 导出 API 数据（必须在 :id 路由之前）
   * @param req 请求对象（包含用户信息）
   * @param all 是否导出全部（仅管理员）
   * @param format 导出格式（json 或 csv）
   */
  @UseGuards(AuthGuard('jwt'))
  @Get('export')
  @Header('Content-Type', 'text/plain')
  async exportApis(
    @Request() req,
    @Query('all') all?: string,
    @Query('format') format?: string,
  ): Promise<string> {
    const userId = req.user.userId;
    const userRole = req.user.role;
    const isAdmin = userRole === 'ADMIN';
    const exportAll = all === 'true';
    const exportFormat = format?.toLowerCase() || 'json';

    // 导出数据
    const exportData = await this.apiRegistryService.exportApis(
      userId,
      isAdmin,
      exportAll,
    );

    // 根据格式返回不同的内容
    if (exportFormat === 'csv') {
      // CSV 格式
      return this.apiRegistryService.convertToCSV(exportData);
    } else {
      // JSON 格式（默认）
      return JSON.stringify(exportData, null, 2);
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.apiRegistryService.findOne(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateApiRegistryDto: UpdateApiRegistryDto) {
    return this.apiRegistryService.update(id, updateApiRegistryDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.apiRegistryService.remove(id);
  }

  /**
   * 导入 API 数据（支持 JSON 和 CSV 格式）
   */
  @UseGuards(AuthGuard('jwt'))
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  async importApis(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const userId = req.user.userId;

    // 验证文件
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // 验证文件类型（支持 JSON 和 CSV）
    const allowedMimeTypes = ['application/json', 'text/csv'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('File must be JSON or CSV format');
    }

    // 验证文件大小（10MB）
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size exceeds 10MB limit');
    }

    // 读取文件内容
    const fileContent = file.buffer.toString('utf-8');

    // 根据文件类型调用不同的导入方法
    const result = await this.apiRegistryService.importApis(
      userId,
      fileContent,
      file.mimetype,
    );

    return result;
  }
}
