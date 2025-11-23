'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, ChevronDown } from 'lucide-react';
import { exportApis } from '@/lib/export-utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ExportButtonProps {
  exportAll?: boolean;
}

export function ExportButton({ exportAll = false }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [exportedFormat, setExportedFormat] = useState<'json' | 'csv'>('json');

  const handleExport = async (format: 'json' | 'csv' = 'json') => {
    setIsExporting(true);
    setExportedFormat(format);
    try {
      await exportApis(exportAll, format);
      setShowSuccess(true);
    } catch (error: any) {
      console.error('Export failed:', error);
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          '导出过程中发生错误'
      );
      setShowError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            disabled={isExporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? '导出中...' : exportAll ? '导出全部' : '导出'}
            <ChevronDown className="ml-2 h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => handleExport('json')}>
            导出为 JSON
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleExport('csv')}>
            导出为 CSV
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 成功提示对话框 */}
      <AlertDialog open={showSuccess} onOpenChange={setShowSuccess}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>✅ 导出成功</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                API 数据已成功导出到 {exportedFormat === 'csv' ? 'CSV' : 'JSON'} 文件。
              </p>
              {exportedFormat === 'json' ? (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-sm font-semibold text-yellow-800 mb-1">
                    ⚠️ 安全提示
                  </p>
                  <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                    <li>导出文件包含完整的 API KEY，请妥善保管</li>
                    <li>不要将文件上传到公共位置</li>
                    <li>不要通过不安全的渠道传输</li>
                    <li>建议加密存储导出文件</li>
                  </ul>
                </div>
              ) : (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <p className="text-sm font-semibold text-blue-800 mb-1">
                    ℹ️ CSV 格式说明
                  </p>
                  <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                    <li>CSV 文件中的 API KEY 已脱敏显示</li>
                    <li>不包含版本历史信息</li>
                    <li>可以在 Excel 或其他表格软件中打开编辑</li>
                  </ul>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 错误提示对话框 */}
      <AlertDialog open={showError} onOpenChange={setShowError}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>❌ 导出失败</AlertDialogTitle>
            <AlertDialogDescription>
              {errorMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>确定</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

