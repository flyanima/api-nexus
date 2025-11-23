'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Eye, EyeOff, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApiKeyDisplayProps {
  apiKey: string;
  className?: string;
  showLabel?: boolean;
  label?: string;
}

export function ApiKeyDisplay({ 
  apiKey, 
  className, 
  showLabel = false,
  label = 'API Key'
}: ApiKeyDisplayProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // 格式化显示：前8个字符 + **** + 后4个字符
  const formatApiKey = (key: string) => {
    if (!key || key.length < 12) return key;
    const prefix = key.substring(0, 8);
    const suffix = key.substring(key.length - 4);
    return `${prefix}${'*'.repeat(Math.min(key.length - 12, 20))}${suffix}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {showLabel && (
        <label className="text-sm font-semibold text-muted-foreground">
          {label}
        </label>
      )}
      <div className="flex items-center gap-2">
        <code className="flex-1 px-3 py-2 bg-muted rounded-md text-sm font-mono truncate">
          {isVisible ? apiKey : formatApiKey(apiKey)}
        </code>
        <Button
          variant="outline"
          size="icon"
          onClick={toggleVisibility}
          title={isVisible ? '隐藏密钥' : '显示完整密钥'}
          className="shrink-0"
        >
          {isVisible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleCopy}
          title="复制密钥"
          className="shrink-0"
        >
          {isCopied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </div>
      {isCopied && (
        <span className="text-xs text-green-600">✓ 已复制到剪贴板</span>
      )}
    </div>
  );
}

