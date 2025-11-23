'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TestApiPage() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult('Testing...');
    try {
      const response = await api.get('/');
      setResult(`✅ Success! Response: ${response.data}`);
    } catch (err: any) {
      setResult(`❌ Error: ${err.message}\n${JSON.stringify(err, null, 2)}`);
    }
    setLoading(false);
  };

  const testLoginDirect = async () => {
    setLoading(true);
    setResult('Testing direct fetch...');
    try {
      const response = await fetch('http://localhost:4000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'test123',
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setResult(`✅ Direct Fetch Success!\nToken: ${data.access_token.substring(0, 50)}...`);
      } else {
        setResult(`❌ Direct Fetch Error:\nStatus: ${response.status}\nData: ${JSON.stringify(data, null, 2)}`);
      }
    } catch (err: any) {
      setResult(`❌ Direct Fetch Error: ${err.message}`);
    }
    setLoading(false);
  };

  const testLogin = async () => {
    setLoading(true);
    setResult('Testing login...');
    try {
      console.log('Sending login request to:', api.defaults.baseURL + '/auth/login');
      const response = await api.post('/auth/login', {
        email: 'test@example.com',
        password: 'test123',
      });
      console.log('Login response:', response);
      setResult(`✅ Login Success!\nToken: ${response.data.access_token.substring(0, 50)}...`);
    } catch (err: any) {
      console.error('Login error:', err);
      if (err.response) {
        setResult(`❌ Login Error:\nStatus: ${err.response.status}\nData: ${JSON.stringify(err.response.data, null, 2)}`);
      } else if (err.request) {
        setResult(`❌ Network Error:\n${err.message}\nRequest: ${JSON.stringify({
          url: err.config?.url,
          method: err.config?.method,
          baseURL: err.config?.baseURL,
          headers: err.config?.headers,
        }, null, 2)}\nRequest was made but no response received`);
      } else {
        setResult(`❌ Error: ${err.message}\nStack: ${err.stack}`);
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-[600px]">
        <CardHeader>
          <CardTitle>API 连接测试</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Button onClick={testConnection} disabled={loading} className="w-full">
              测试后端连接 (GET /)
            </Button>
            <Button onClick={testLogin} disabled={loading} className="w-full">
              测试登录 - Axios (POST /auth/login)
            </Button>
            <Button onClick={testLoginDirect} disabled={loading} className="w-full" variant="outline">
              测试登录 - Direct Fetch (POST /auth/login)
            </Button>
          </div>
          {result && (
            <pre className="p-4 bg-gray-100 dark:bg-gray-800 rounded-md overflow-auto max-h-96 text-sm">
              {result}
            </pre>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>API Base URL: {api.defaults.baseURL}</p>
            <p>Environment: {process.env.NODE_ENV}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

