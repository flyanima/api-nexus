'use client';

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Trash, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { ApiKeyDisplay } from '@/components/api-key-display';
import { useRouter } from 'next/navigation';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function ApiDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const router = useRouter();
  const [apiData, setApiData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    try {
      const apiRes = await api.get(`/apis/${id}`);
      setApiData(apiRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/apis/${id}`);
      // 删除成功，跳转回列表页
      router.push('/apis');
    } catch (error: any) {
      console.error('删除失败:', error);
      const errorMsg = error.response?.data?.message || '删除失败，请重试';
      alert(errorMsg);
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    );
  }

  if (!apiData) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <div className="text-muted-foreground">API 不存在</div>
        <Link href="/apis">
          <Button variant="outline">返回列表</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/apis">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
              {apiData.name}
              <Badge variant={apiData.status === 'ACTIVE' ? 'default' : 'secondary'}>
                {apiData.status}
              </Badge>
            </h2>
            <p className="text-muted-foreground">{apiData.description || '无描述'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="destructive" 
            size="icon" 
            onClick={() => setShowDeleteDialog(true)}
            disabled={deleting}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="info" className="w-full">
        <TabsList>
          <TabsTrigger value="info">基本信息</TabsTrigger>
          <TabsTrigger value="stats">统计信息</TabsTrigger>
        </TabsList>
        
        <TabsContent value="info" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>API 详细信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">名称</label>
                  <p className="text-lg">{apiData.name}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">状态</label>
                  <p className="text-lg">
                    <Badge variant={apiData.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {apiData.status}
                    </Badge>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">Base URL</label>
                  <p className="text-lg">{apiData.baseUrl || '未设置'}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">所有者</label>
                  <p className="text-lg">{apiData.owner?.name || apiData.owner?.email}</p>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-semibold text-muted-foreground">描述</label>
                  <p className="text-lg">{apiData.description || '无描述'}</p>
                </div>
                {apiData.apiKey && (
                  <div className="col-span-2">
                    <ApiKeyDisplay
                      apiKey={apiData.apiKey}
                      showLabel={true}
                      label="API 密钥"
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">创建时间</label>
                  <p className="text-lg">{new Date(apiData.createdAt).toLocaleString('zh-CN')}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-muted-foreground">更新时间</label>
                  <p className="text-lg">{new Date(apiData.updatedAt).toLocaleString('zh-CN')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>统计信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-primary">
                    {apiData.versions?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">版本数量</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-green-600">
                    {apiData.status === 'ACTIVE' ? '活跃' : '非活跃'}
                  </div>
                  <div className="text-sm text-muted-foreground">当前状态</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">
                    {Math.floor((Date.now() - new Date(apiData.createdAt).getTime()) / (1000 * 60 * 60 * 24))}
                  </div>
                  <div className="text-sm text-muted-foreground">运行天数</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 删除确认对话框 */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除 API "{apiData.name}" 吗？
              <br />
              <span className="text-red-600 font-semibold">此操作无法撤销！</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? '删除中...' : '确认删除'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
