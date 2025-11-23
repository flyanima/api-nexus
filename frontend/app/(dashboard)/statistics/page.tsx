'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { ApiKeyDisplay } from '@/components/api-key-display';

export default function StatisticsPage() {
  const [apis, setApis] = useState<any[]>([]);
  const [filteredApis, setFilteredApis] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    beta: 0,
    deprecated: 0,
  });

  useEffect(() => {
    const fetchApis = async () => {
      try {
        const res = await api.get('/apis');
        setApis(res.data);
        setFilteredApis(res.data);
        
        // 计算统计数据
        setStats({
          total: res.data.length,
          active: res.data.filter((a: any) => a.status === 'ACTIVE').length,
          beta: res.data.filter((a: any) => a.status === 'BETA').length,
          deprecated: res.data.filter((a: any) => a.status === 'DEPRECATED').length,
        });
      } catch (error) {
        console.error(error);
      }
    };
    fetchApis();
  }, []);

  useEffect(() => {
    let filtered = apis;

    // 状态筛选
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((api) => api.status === statusFilter);
    }

    // 搜索筛选
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (api) =>
          api.name.toLowerCase().includes(lowerSearch) ||
          api.description?.toLowerCase().includes(lowerSearch) ||
          api.baseUrl?.toLowerCase().includes(lowerSearch)
      );
    }

    setFilteredApis(filtered);
  }, [searchTerm, statusFilter, apis]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'default';
      case 'BETA':
        return 'secondary';
      case 'DEPRECATED':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return '活跃';
      case 'BETA':
        return '测试';
      case 'DEPRECATED':
        return '已废弃';
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">API 统计</h2>

      {/* 统计卡片 */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              总数
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              活跃
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              测试
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats.beta}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              已废弃
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{stats.deprecated}</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardHeader>
          <CardTitle>API 列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索 API 名称、描述或 URL..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="筛选状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">全部状态</SelectItem>
                  <SelectItem value="ACTIVE">活跃</SelectItem>
                  <SelectItem value="BETA">测试</SelectItem>
                  <SelectItem value="DEPRECATED">已废弃</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 表格 */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead className="w-[250px]">Base URL</TableHead>
                  <TableHead className="w-[200px]">API KEY</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[120px]">所有者</TableHead>
                  <TableHead className="w-[150px]">创建时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApis.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                      {searchTerm || statusFilter !== 'ALL'
                        ? '没有找到匹配的 API'
                        : '暂无 API 数据'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredApis.map((api) => (
                    <TableRow key={api.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <Link
                          href={`/apis/${api.id}`}
                          className="text-primary hover:underline"
                        >
                          {api.name}
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-[300px] truncate">
                        {api.description || '-'}
                      </TableCell>
                      <TableCell className="font-mono text-xs truncate">
                        {api.baseUrl || '-'}
                      </TableCell>
                      <TableCell>
                        {api.apiKey ? (
                          <ApiKeyDisplay apiKey={api.apiKey} />
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(api.status)}>
                          {getStatusText(api.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>{api.owner?.email || '-'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(api.createdAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* 结果统计 */}
          <div className="mt-4 text-sm text-muted-foreground">
            显示 {filteredApis.length} 个结果
            {(searchTerm || statusFilter !== 'ALL') && ` (共 ${apis.length} 个 API)`}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
