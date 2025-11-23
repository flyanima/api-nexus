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
  name: z.string().optional(),
});

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState('');

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      name: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log('=== Register Form Submitted ===');
    console.log('Form values:', values);

    setError('');

    try {
      console.log('Sending register request...');
      const response = await api.post('/auth/register', values);
      console.log('Register response received:', response.data);

      const { access_token, user } = response.data;
      console.log('Access token received:', access_token ? 'Yes' : 'No');
      console.log('User data:', user);

      if (access_token) {
        // 使用注册返回的 token 再次获取标准化的用户信息，保证与登录流程一致
        console.log('Fetching user profile with new token...');
        const profileRes = await api.get('/auth/profile', {
          headers: { Authorization: `Bearer ${access_token}` },
        });
        console.log('Profile after register:', profileRes.data);

        // 这里的 profileRes.data 应该包含 id/userId/email/role/name/createdAt 等字段
        console.log('Setting auth state with profile data...');
        setAuth(access_token, profileRes.data);

        console.log('Redirecting to dashboard...');
        router.push('/dashboard');
      } else {
        // 如果后端没有返回 token（旧版本 API），跳转到登录页
        console.log('No token received, redirecting to login...');
        router.push('/login');
      }
    } catch (err: any) {
      console.error('=== Register Error ===');
      console.error('Error object:', err);

      if (err.response) {
        console.error('Error response data:', err.response.data);
        setError(`Registration failed: ${err.response.data?.message || 'Email might be taken'}`);
      } else {
        setError('Registration failed. Please try again.');
      }
    }
  }

  return (
    <Card className="w-[350px]">
      <CardHeader>
        <CardTitle>Register</CardTitle>
        <CardDescription>Create a new account.</CardDescription>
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
                    <Input type="password" placeholder="******" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" className="w-full">Register</Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          Already have an account?{' '}
          <Link href="/login" className="underline">
            Login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
