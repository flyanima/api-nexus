'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';
import { useState } from 'react';
import Link from 'next/link';

const formSchema = z.object({
  email: z.string().min(3, 'Username/Email must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log('=== Login Form Submitted ===');
    console.log('Form values:', values);
    console.log('API Base URL:', api.defaults.baseURL);

    setError(''); // 清除之前的错误

    try {
      console.log('Sending login request...');
      const response = await api.post('/auth/login', values);
      console.log('Login response received:', response);

      const { access_token } = response.data;
      console.log('Access token received:', access_token ? 'Yes' : 'No');

      // Decode token to get user info (simplified for now, ideally decode JWT)
      // For now, we'll just fetch profile
      console.log('Fetching user profile...');
      const profileRes = await api.get('/auth/profile', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      console.log('Profile response:', profileRes.data);

      console.log('Setting auth state...');
      setAuth(access_token, profileRes.data);

      console.log('Redirecting to dashboard...');
      router.push('/dashboard');
    } catch (err: any) {
      console.error('=== Login Error ===');
      console.error('Error object:', err);

      if (err.response) {
        console.error('Error response data:', err.response.data);
        console.error('Error response status:', err.response.status);
        console.error('Error response headers:', err.response.headers);
        setError(`Login failed: ${err.response.data?.message || err.response.statusText}`);
      } else if (err.request) {
        console.error('Error request:', err.request);
        console.error('No response received from server');
        setError('Network error: Unable to connect to server');
      } else {
        console.error('Error message:', err.message);
        setError(`Error: ${err.message}`);
      }
    }
  }

  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle>Login</CardTitle>
        <CardDescription>Enter your credentials to access your account.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username or Email</FormLabel>
                  <FormControl>
                    <Input placeholder="admin or admin@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="admin123" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full">Login</Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          Don't have an account?{' '}
          <Link href="/register" className="underline">
            Register
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
