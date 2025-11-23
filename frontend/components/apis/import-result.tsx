'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ImportResult } from '@/lib/import-utils';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface ImportResultDisplayProps {
  result: ImportResult;
  open: boolean;
  onClose: () => void;
}

export function ImportResultDisplay({
  result,
  open,
  onClose,
}: ImportResultDisplayProps) {
  const handleClose = () => {
    onClose();
    // 刷新页面以显示新导入的 API
    window.location.reload();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {result.success ? '✅ 导入完成' : '⚠️ 导入完成（有错误）'}
          </DialogTitle>
          <DialogDescription>{result.message}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* 统计信息 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 p-3 rounded-md text-center">
              <div className="flex items-center justify-center mb-1">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-700">
                {result.imported}
              </div>
              <div className="text-xs text-green-600">成功导入</div>
            </div>
            <div className="bg-yellow-50 p-3 rounded-md text-center">
              <div className="flex items-center justify-center mb-1">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-700">
                {result.skipped}
              </div>
              <div className="text-xs text-yellow-600">已跳过</div>
            </div>
            <div className="bg-red-50 p-3 rounded-md text-center">
              <div className="flex items-center justify-center mb-1">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-700">
                {result.failed}
              </div>
              <div className="text-xs text-red-600">导入失败</div>
            </div>
          </div>

          {/* 成功导入的 API */}
          {result.details.imported.length > 0 && (
            <div className="bg-green-50 border border-green-200 p-3 rounded-md">
              <p className="text-sm font-semibold text-green-800 mb-2">
                ✅ 成功导入 ({result.details.imported.length})
              </p>
              <ul className="text-sm text-green-700 space-y-1 max-h-32 overflow-y-auto">
                {result.details.imported.map((name, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="h-3 w-3 mr-2 flex-shrink-0" />
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 跳过的 API */}
          {result.details.skipped.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md">
              <p className="text-sm font-semibold text-yellow-800 mb-2">
                ⚠️ 已跳过 ({result.details.skipped.length})
              </p>
              <ul className="text-sm text-yellow-700 space-y-1 max-h-32 overflow-y-auto">
                {result.details.skipped.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <AlertCircle className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="text-xs ml-2">({item.reason})</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 失败的 API */}
          {result.details.failed.length > 0 && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-md">
              <p className="text-sm font-semibold text-red-800 mb-2">
                ❌ 导入失败 ({result.details.failed.length})
              </p>
              <ul className="text-sm text-red-700 space-y-1 max-h-32 overflow-y-auto">
                {result.details.failed.map((item, index) => (
                  <li key={index} className="flex items-start">
                    <XCircle className="h-3 w-3 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="text-xs ml-2 block">错误: {item.error}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleClose}>关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

