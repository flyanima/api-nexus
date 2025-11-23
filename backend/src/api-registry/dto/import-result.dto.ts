/**
 * 导入结果 DTO
 */
export class ImportResultDto {
  success: boolean;
  message: string;
  imported: number;
  skipped: number;
  failed: number;
  details: {
    imported: string[];
    skipped: Array<{ name: string; reason: string }>;
    failed: Array<{ name: string; error: string }>;
  };
}

