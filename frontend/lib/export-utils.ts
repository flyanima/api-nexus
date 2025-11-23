import api from './api';

/**
 * 导出 API 数据到文件
 * @param exportAll 是否导出全部（仅管理员）
 * @param format 导出格式（json 或 csv）
 * @returns Promise<void>
 */
export async function exportApis(
  exportAll: boolean = false,
  format: 'json' | 'csv' = 'json'
): Promise<void> {
  try {
    // 调用后端导出 API
    const params: any = { format };
    if (exportAll) {
      params.all = 'true';
    }

    const response = await api.get('/apis/export', {
      params,
      responseType: 'blob',
    });

    // 创建 Blob 对象
    const contentType = format === 'csv' ? 'text/csv' : 'application/json';
    const blob = new Blob([response.data], { type: contentType });

    // 创建下载链接
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    // 生成文件名：apis-export-YYYY-MM-DD.json/csv
    const extension = format === 'csv' ? 'csv' : 'json';
    const filename = `apis-export-${new Date().toISOString().split('T')[0]}.${extension}`;
    link.download = filename;

    // 触发下载
    document.body.appendChild(link);
    link.click();

    // 清理
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

/**
 * 格式化导出文件大小
 * @param bytes 字节数
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

