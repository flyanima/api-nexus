import { Injectable } from '@nestjs/common';
import { CreateApiRegistryDto } from './dto/create-api-registry.dto';
import { UpdateApiRegistryDto } from './dto/update-api-registry.dto';
import { PrismaService } from '../prisma/prisma.service';
import { ApiStatus } from '@prisma/client';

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
}
