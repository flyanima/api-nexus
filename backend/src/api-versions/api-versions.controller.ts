import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiVersionsService } from './api-versions.service';
import { CreateApiVersionDto } from './dto/create-api-version.dto';
import { UpdateApiVersionDto } from './dto/update-api-version.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('api-versions')
export class ApiVersionsController {
  constructor(private readonly apiVersionsService: ApiVersionsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Body() createApiVersionDto: CreateApiVersionDto) {
    return this.apiVersionsService.create(createApiVersionDto);
  }

  @Get()
  findAll(@Query('apiId') apiId?: string) {
    return this.apiVersionsService.findAll(apiId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.apiVersionsService.findOne(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateApiVersionDto: UpdateApiVersionDto) {
    return this.apiVersionsService.update(id, updateApiVersionDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.apiVersionsService.remove(id);
  }
}
