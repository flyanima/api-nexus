'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { importApis, ImportResult } from '@/lib/import-utils';
import { ImportResultDisplay } from './import-result';

interface ImportDialogProps {
  file: File;
  previewData: {
    version: string;
    exportedAt: string;
    exportedBy: { email: string };
    totalApis: number;
    totalVersions: number;
  };
  open: boolean;
  onClose: () => void;
}

export function ImportDialog({
  file,
  previewData,
  open,
  onClose,
}: ImportDialogProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string>('');

  const handleImport = async () => {
    setIsImporting(true);
    setError('');

    try {
      const result = await importApis(file);
      setImportResult(result);
    } catch (err: any) {
      console.error('Import error:', err);
      setError(
        err.response?.data?.message ||
          err.message ||
          '导入过程中发生错误'
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setImportResult(null);
    setError('');
    onClose();
  };

  // 如果已有导入结果，显示结果页面
  if (importResult) {
    return (
      <ImportResultDisplay
        result={importResult}
        open={open}
        onClose={handleClose}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>导入 API 数据</DialogTitle>
          <DialogDescription>
            请确认要导入的数据信息
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 文件信息 */}
          <div className="bg-gray-50 p-4 rounded-md space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">文件名:</span>
              <span className="font-medium">{file.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">文件大小:</span>
              <span className="font-medium">
                {(file.size / 1024).toFixed(2)} KB
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">格式版本:</span>
              <span className="font-medium">{previewData.version}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">导出时间:</span>
              <span className="font-medium">
                {new Date(previewData.exportedAt).toLocaleString('zh-CN')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">导出用户:</span>
              <span className="font-medium">{previewData.exportedBy.email}</span>
            </div>
          </div>

          {/* 数据统计 */}
          <div className="bg-blue-50 p-4 rounded-md space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-blue-800 font-semibold">API 数量:</span>
              <span className="text-blue-900 font-bold">{previewData.totalApis}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-800 font-semibold">版本数量:</span>
              <span className="text-blue-900 font-bold">{previewData.totalVersions}</span>
            </div>
          </div>

          {/* 警告提示 */}
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md">
            <p className="text-sm font-semibold text-yellow-800 mb-1">
              ⚠️ 导入说明
            </p>
            <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
              <li>导入的 API 将归属于当前登录用户</li>
              <li>如果 API KEY 已存在，该 API 将被跳过</li>
              <li>导入过程不可撤销，请谨慎操作</li>
            </ul>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-md">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isImporting}>
            取消
          </Button>
          <Button onClick={handleImport} disabled={isImporting}>
            {isImporting ? '导入中...' : '确认导入'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

