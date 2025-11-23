import { ApiStatus } from '@prisma/client';

/**
 * 导出的版本信息
 */
export class ExportedVersionDto {
  version: string;
  spec: string;
  createdAt: string;
}

/**
 * 导出的单个 API 信息
 */
export class ExportedApiDto {
  id?: string; // API ID（可选，用于 CSV 导出）
  name: string;
  description: string | null;
  baseUrl: string | null;
  apiKey: string;
  status: ApiStatus;
  owner?: ExportedByDto; // 所有者信息（可选，用于 CSV 导出）
  versions: ExportedVersionDto[];
  createdAt: string;
  updatedAt: string;
}

/**
 * 导出用户信息
 */
export class ExportedByDto {
  id: string;
  email: string;
  name: string | null;
}

/**
 * 导出元数据
 */
export class ExportMetadataDto {
  totalApis: number;
  totalVersions: number;
}

/**
 * 完整的导出数据结构
 */
export class ExportDataDto {
  version: string;
  exportedAt: string;
  exportedBy: ExportedByDto;
  apis: ExportedApiDto[];
  metadata: ExportMetadataDto;
}

