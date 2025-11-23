'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Server, CheckCircle2, XCircle, Database } from 'lucide-react';
import { ExportButton } from '@/components/apis/export-button';
import { ImportButton } from '@/components/apis/import-button';
import { CsvTemplateButton } from '@/components/apis/csv-template-button';
import { useAuthStore } from '@/store/auth-store';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'ADMIN';

  const [stats, setStats] = useState({
    totalApis: 0,
    activeApis: 0,
    deprecatedApis: 0,
    betaApis: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apisRes = await api.get('/apis');
        const apis = apisRes.data;
        setStats({
          totalApis: apis.length,
          activeApis: apis.filter((a: any) => a.status === 'ACTIVE').length,
          deprecatedApis: apis.filter((a: any) => a.status === 'DEPRECATED').length,
          betaApis: apis.filter((a: any) => a.status === 'BETA').length,
        });
      } catch (error) {
        console.error('Failed to fetch stats', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">仪表板</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总 API 数</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalApis}</div>
            <p className="text-xs text-muted-foreground">所有已注册的 API</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃 API</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.activeApis}</div>
            <p className="text-xs text-muted-foreground">正在使用的 API</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">测试 API</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.betaApis}</div>
            <p className="text-xs text-muted-foreground">测试阶段的 API</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已废弃 API</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.deprecatedApis}</div>
            <p className="text-xs text-muted-foreground">不再使用的 API</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>快速开始</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-muted-foreground">
            欢迎使用 API 管理平台！您可以：
          </p>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            <li>点击侧边栏 "APIs" 查看和管理所有 API</li>
            <li>点击 "Create API" 添加新的 API 信息</li>
            <li>使用搜索功能快速查找 API</li>
            <li>按状态分类查看不同类型的 API</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            数据管理
          </CardTitle>
          <CardDescription>
            导入和导出您的 API 数据，支持 JSON 和 CSV 格式
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">导出数据</h4>
              <p className="text-sm text-muted-foreground mb-3">
                将您的 API 数据导出为 JSON 或 CSV 格式，用于备份或迁移。
                {isAdmin && ' 管理员可以导出所有用户的数据。'}
              </p>
              <div className="flex items-center gap-2">
                <ExportButton exportAll={false} />
                {isAdmin && <ExportButton exportAll={true} />}
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-2">导入数据</h4>
              <p className="text-sm text-muted-foreground mb-3">
                从 JSON 或 CSV 文件导入 API 数据。导入的 API 将归属于您的账户。
              </p>
              <div className="flex items-center gap-2">
                <ImportButton />
                <CsvTemplateButton />
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="text-sm font-medium mb-2">格式说明</h4>
              <div className="space-y-2 text-xs text-muted-foreground">
                <div>
                  <strong>JSON 格式：</strong>
                  <ul className="list-disc list-inside ml-2 mt-1">
                    <li>包含完整的 API 信息和版本历史</li>
                    <li>适合完整备份和迁移</li>
                    <li>文件较大，但数据完整</li>
                  </ul>
                </div>
                <div>
                  <strong>CSV 格式：</strong>
                  <ul className="list-disc list-inside ml-2 mt-1">
                    <li>仅包含 API 基本信息（不含版本历史）</li>
                    <li>适合在 Excel 中查看和编辑</li>
                    <li>文件较小，加载更快</li>
                    <li>导出时 API KEY 会脱敏显示</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950 p-3">
                <p className="text-xs text-amber-800 dark:text-amber-200">
                  <strong>⚠️ 安全提示：</strong> JSON 导出的文件包含完整的 API KEY，请妥善保管。
                  CSV 导出时 API KEY 会脱敏显示。导入时如果 API KEY 已存在，该 API 将被跳过。
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
