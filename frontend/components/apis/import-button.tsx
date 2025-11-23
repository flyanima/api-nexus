'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { validateImportFile, previewImportFile } from '@/lib/import-utils';
import { ImportDialog } from './import-dialog';

export function ImportButton() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件
    const validation = validateImportFile(file);
    if (!validation.valid) {
      setError(validation.error || '文件验证失败');
      return;
    }

    // 预览文件
    const preview = await previewImportFile(file);
    if (!preview.valid) {
      setError(preview.error || '文件预览失败');
      return;
    }

    // 设置文件和预览数据
    setSelectedFile(file);
    setPreviewData(preview.data);
    setShowDialog(true);
    setError('');
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleDialogClose = () => {
    setShowDialog(false);
    setSelectedFile(null);
    setPreviewData(null);
    // 重置文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.csv,application/json,text/csv"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button variant="outline" size="sm" onClick={handleClick}>
        <Upload className="mr-2 h-4 w-4" />
        导入
      </Button>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-md shadow-lg">
          {error}
        </div>
      )}

      {showDialog && selectedFile && previewData && (
        <ImportDialog
          file={selectedFile}
          previewData={previewData}
          open={showDialog}
          onClose={handleDialogClose}
        />
      )}
    </>
  );
}

