import api from './api';

/**
 * 导入结果接口
 */
export interface ImportResult {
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

/**
 * 导入 API 数据
 * @param file 要导入的 JSON 文件
 * @returns Promise<ImportResult>
 */
export async function importApis(file: File): Promise<ImportResult> {
  // 创建 FormData
  const formData = new FormData();
  formData.append('file', file);

  try {
    // 调用后端导入 API
    const response = await api.post<ImportResult>('/apis/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error: any) {
    console.error('Import failed:', error);
    throw error;
  }
}

/**
 * 验证导入文件
 * @param file 要验证的文件
 * @returns 验证结果
 */
export function validateImportFile(file: File): {
  valid: boolean;
  error?: string;
} {
  // 验证文件类型（支持 JSON 和 CSV）
  const allowedTypes = ['application/json', 'text/csv'];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: '文件必须是 JSON 或 CSV 格式',
    };
  }

  // 验证文件大小（10MB）
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: '文件大小不能超过 10MB',
    };
  }

  return { valid: true };
}

/**
 * 读取并预览导入文件
 * @param file 要预览的文件
 * @returns Promise<预览数据>
 */
export async function previewImportFile(file: File): Promise<{
  valid: boolean;
  error?: string;
  data?: {
    version: string;
    exportedAt: string;
    exportedBy: { email: string };
    totalApis: number;
    totalVersions: number;
  };
}> {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;

        // 判断文件类型
        if (file.type === 'text/csv') {
          // CSV 文件
          const lines = content.split('\n').filter(line => line.trim());
          const totalApis = lines.length - 1; // 减去表头行

          resolve({
            valid: true,
            data: {
              version: 'CSV',
              exportedAt: new Date().toISOString(),
              exportedBy: { email: 'CSV Import' },
              totalApis: totalApis > 0 ? totalApis : 0,
              totalVersions: 0, // CSV 不包含版本信息
            },
          });
        } else {
          // JSON 文件
          const data = JSON.parse(content);

          // 验证数据结构
          if (!data.version || !data.apis || !Array.isArray(data.apis)) {
            resolve({
              valid: false,
              error: '无效的导出文件格式',
            });
            return;
          }

          // 计算统计信息
          const totalVersions = data.apis.reduce(
            (sum: number, api: any) => sum + (api.versions?.length || 0),
            0
          );

          resolve({
            valid: true,
            data: {
              version: data.version,
              exportedAt: data.exportedAt,
              exportedBy: data.exportedBy,
              totalApis: data.apis.length,
              totalVersions,
            },
          });
        }
      } catch (error) {
        resolve({
          valid: false,
          error: file.type === 'text/csv' ? '无法解析 CSV 文件' : '无法解析 JSON 文件',
        });
      }
    };

    reader.onerror = () => {
      resolve({
        valid: false,
        error: '读取文件失败',
      });
    };

    reader.readAsText(file);
  });
}

