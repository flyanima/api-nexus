import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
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
}
