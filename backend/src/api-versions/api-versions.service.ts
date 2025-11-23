import { Injectable } from '@nestjs/common';
import { CreateApiVersionDto } from './dto/create-api-version.dto';
import { UpdateApiVersionDto } from './dto/update-api-version.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ApiVersionsService {
  constructor(private prisma: PrismaService) {}

  create(createApiVersionDto: CreateApiVersionDto) {
    return this.prisma.apiVersion.create({
      data: createApiVersionDto,
    });
  }

  findAll(apiId?: string) {
    if (apiId) {
      return this.prisma.apiVersion.findMany({ where: { apiId } });
    }
    return this.prisma.apiVersion.findMany();
  }

  findOne(id: string) {
    return this.prisma.apiVersion.findUnique({ where: { id } });
  }

  update(id: string, updateApiVersionDto: UpdateApiVersionDto) {
    return this.prisma.apiVersion.update({
      where: { id },
      data: updateApiVersionDto,
    });
  }

  remove(id: string) {
    return this.prisma.apiVersion.delete({ where: { id } });
  }
}
