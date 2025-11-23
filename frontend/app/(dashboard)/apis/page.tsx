'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ApiKeyDisplay } from '@/components/api-key-display';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  baseUrl: z.string().url().optional().or(z.literal('')),
  apiKey: z.string().min(1, 'API KEY is required'),
  status: z.enum(['ACTIVE', 'DEPRECATED', 'BETA']),
});

export default function ApisPage() {
  const [apis, setApis] = useState<any[]>([]);
  const [filteredApis, setFilteredApis] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      baseUrl: '',
      apiKey: '',
      status: 'ACTIVE',
    },
  });

  const fetchApis = async () => {
    try {
      const res = await api.get('/apis');
      setApis(res.data);
      setFilteredApis(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchApis();
  }, []);

  useEffect(() => {
    const lowerSearch = search.toLowerCase();
    setFilteredApis(
      apis.filter(
        (a) =>
          a.name.toLowerCase().includes(lowerSearch) ||
          a.description?.toLowerCase().includes(lowerSearch)
      )
    );
  }, [search, apis]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // Remove empty baseUrl to avoid validation error
      const payload = {
        ...values,
        baseUrl: values.baseUrl || undefined,
      };
      await api.post('/apis', payload);
      setOpen(false);
      form.reset();
      fetchApis();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">APIs</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create API
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create API</DialogTitle>
              <DialogDescription>
                Add a new API to the registry.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="My API" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="Description..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="baseUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://api.example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API KEY</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter API KEY" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="BETA">Beta</SelectItem>
                          <SelectItem value="DEPRECATED">Deprecated</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit">Save</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search APIs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredApis.map((api) => (
          <Card key={api.id} className="h-full flex flex-col">
            <Link href={`/apis/${api.id}`} className="flex-1">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>{api.name}</CardTitle>
                  <Badge variant={api.status === 'ACTIVE' ? 'default' : 'secondary'}>
                    {api.status}
                  </Badge>
                </div>
                <CardDescription>{api.description || 'No description'}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground truncate">
                  {api.baseUrl || 'No Base URL'}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  Owner: {api.owner?.name || api.owner?.email}
                </div>
              </CardContent>
            </Link>
            {api.apiKey && (
              <CardContent className="pt-0 border-t">
                <ApiKeyDisplay apiKey={api.apiKey} showLabel={true} label="API Key" />
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
