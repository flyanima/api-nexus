'use client';

import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';

export function CsvTemplateButton() {
  const handleDownload = () => {
    // CSV 模板内容
    const headers = [
      'Name',
      'Description',
      'Base URL',
      'API KEY',
      'Status',
    ];

    // 示例数据
    const examples = [
      [
        'Example API 1',
        'This is a sample API for demonstration',
        'https://api.example.com',
        'sk-test-1234567890abcdef1234567890ab',
        'ACTIVE',
      ],
      [
        'Example API 2',
        'Another sample API with different status',
        'https://api2.example.com',
        'sk-prod-abcdef1234567890abcdef123456',
        'BETA',
      ],
      [
        'Example API 3',
        'Deprecated API example',
        '',
        'sk-test-fedcba0987654321fedcba098765',
        'DEPRECATED',
      ],
    ];

    // 转义 CSV 字段
    const escapeCSV = (value: string): string => {
      if (!value) return '';
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };

    // 生成 CSV 内容
    const csvLines = [
      headers.join(','),
      ...examples.map((row) => row.map(escapeCSV).join(',')),
    ];

    const csvContent = csvLines.join('\n');

    // 创建 Blob 并下载
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'api-import-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleDownload}>
      <FileDown className="mr-2 h-4 w-4" />
      下载 CSV 模板
    </Button>
  );
}

