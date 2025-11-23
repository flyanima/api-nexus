'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { User, Database, Info, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function SettingsPage() {
  const { user, logout, setAuth } = useAuthStore();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalApis: 0,
    myApis: 0,
    lastLogin: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
  });
  const [updateMessage, setUpdateMessage] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apisRes = await api.get('/apis');
        const myApis = apisRes.data.filter((a: any) => a.ownerId === user?.id);
        setStats({
          totalApis: apisRes.data.length,
          myApis: myApis.length,
          lastLogin: new Date().toLocaleString('zh-CN'),
        });
      } catch (error) {
        console.error(error);
      }
    };
    if (user) {
      fetchStats();
      // 初始化编辑表单
      setEditForm({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleUpdateProfile = async () => {
    try {
      setUpdateMessage('');
      const response = await api.patch(`/users/${user?.id}`, {
        name: editForm.name,
      });

      // 更新本地用户状态
      if (user) {
        const token = useAuthStore.getState().token;
        if (token) {
          setAuth(token, { ...user, name: editForm.name });
        }
      }

      setUpdateMessage('个人信息更新成功！');
      setIsEditing(false);

      // 3秒后清除消息
      setTimeout(() => setUpdateMessage(''), 3000);
    } catch (error) {
      console.error('Update profile error:', error);
      setUpdateMessage('更新失败，请稍后重试');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return '管理员';
      case 'EDITOR':
        return '编辑者';
      case 'VIEWER':
        return '查看者';
      default:
        return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'destructive';
      case 'EDITOR':
        return 'default';
      case 'VIEWER':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">设置</h2>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" />
            个人信息
          </TabsTrigger>
          <TabsTrigger value="data">
            <Database className="mr-2 h-4 w-4" />
            数据统计
          </TabsTrigger>
          <TabsTrigger value="about">
            <Info className="mr-2 h-4 w-4" />
            关于
          </TabsTrigger>
        </TabsList>

        {/* 个人信息 */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>账户信息</CardTitle>
              <CardDescription>
                {isEditing ? '编辑您的个人信息' : '查看您的账户详细信息'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {updateMessage && (
                <div className={`p-3 rounded-md ${updateMessage.includes('成功') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {updateMessage}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>用户名/邮箱</Label>
                  <Input value={user?.email || ''} disabled />
                </div>
                <div className="space-y-2">
                  <Label>显示名称</Label>
                  <Input
                    value={isEditing ? editForm.name : (user?.name || '未设置')}
                    disabled={!isEditing}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    placeholder="请输入显示名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label>角色</Label>
                  <div>
                    <Badge variant={getRoleColor(user?.role || '')}>
                      {getRoleName(user?.role || '')}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>用户 ID</Label>
                  <Input value={user?.id || ''} disabled className="font-mono text-xs" />
                </div>
              </div>
              <div className="flex gap-2">
                {!isEditing ? (
                  <Button onClick={() => setIsEditing(true)}>
                    编辑个人信息
                  </Button>
                ) : (
                  <>
                    <Button onClick={handleUpdateProfile}>
                      保存更改
                    </Button>
                    <Button variant="outline" onClick={() => {
                      setIsEditing(false);
                      setEditForm({
                        name: user?.name || '',
                        email: user?.email || '',
                      });
                      setUpdateMessage('');
                    }}>
                      取消
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>账户操作</CardTitle>
              <CardDescription>管理您的账户</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                退出登录
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 数据统计 */}
        <TabsContent value="data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>我的统计</CardTitle>
              <CardDescription>查看您的使用数据</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-primary">{stats.myApis}</div>
                  <div className="text-sm text-muted-foreground mt-1">我创建的 API</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">{stats.totalApis}</div>
                  <div className="text-sm text-muted-foreground mt-1">系统总 API</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-3xl font-bold text-green-600">
                    {stats.myApis > 0 ? Math.round((stats.myApis / stats.totalApis) * 100) : 0}%
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">贡献占比</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>活动记录</CardTitle>
              <CardDescription>最近的活动信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">最后登录时间</span>
                <span className="text-sm font-medium">{stats.lastLogin}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">账户创建时间</span>
                <span className="text-sm font-medium">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleString('zh-CN') : '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-muted-foreground">账户状态</span>
                <Badge variant="default">正常</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 关于 */}
        <TabsContent value="about" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>关于 API Nexus</CardTitle>
              <CardDescription>系统信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-semibold">版本信息</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">系统版本</span>
                    <span className="font-mono">v1.0.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">前端</span>
                    <span className="font-mono">Next.js 16</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">后端</span>
                    <span className="font-mono">NestJS</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">数据库</span>
                    <span className="font-mono">PostgreSQL</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">功能特性</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>API 信息管理（增删改查）</li>
                  <li>实时搜索和筛选</li>
                  <li>状态分类统计</li>
                  <li>表格和卡片双视图</li>
                  <li>用户认证和权限管理</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">服务状态</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">前端服务</span>
                    <Badge variant="default">运行中</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">后端服务</span>
                    <Badge variant="default">运行中</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">数据库</span>
                    <Badge variant="default">运行中</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">端口配置</h3>
                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">前端</span>
                    <span>:3001</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">后端</span>
                    <span>:4000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">数据库</span>
                    <span>:5433</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Adminer</span>
                    <span>:8080</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>使用帮助</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>📖 查看项目文档：</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>SIMPLE_GUIDE.md - 简化版使用指南</li>
                <li>STATISTICS_GUIDE.md - 统计功能说明</li>
                <li>FINAL_SUMMARY.md - 项目完整总结</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
