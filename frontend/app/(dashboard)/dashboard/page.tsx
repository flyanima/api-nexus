'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Server, CheckCircle2, XCircle } from 'lucide-react';

export default function DashboardPage() {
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
    </div>
  );
}
