'use client';

import { useState } from 'react';

export default function TestLoginPage() {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('admin123');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testLogin = async () => {
    setLoading(true);
    setResult(null);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      
      // Test login
      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
      }

      // Test profile fetch
      const profileResponse = await fetch(`${API_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${loginData.access_token}`
        }
      });

      const profileData = await profileResponse.json();

      if (!profileResponse.ok) {
        throw new Error(`Profile fetch failed: ${JSON.stringify(profileData)}`);
      }

      setResult({
        success: true,
        token: loginData.access_token,
        profile: profileData,
        apiUrl: API_URL
      });

    } catch (error: any) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6">API Login Test</h1>
        
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <button
            onClick={testLogin}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Testing...' : 'Test Login'}
          </button>
        </div>

        {result && (
          <div className={`p-6 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
            <h3 className="text-lg font-bold mb-4">
              {result.success ? '✅ Login Successful!' : '❌ Login Failed'}
            </h3>
            
            {result.success ? (
              <div className="space-y-4">
                <div>
                  <p className="font-semibold mb-2">API URL:</p>
                  <pre className="bg-white p-3 rounded border overflow-x-auto text-sm">
                    {result.apiUrl}
                  </pre>
                </div>
                <div>
                  <p className="font-semibold mb-2">Access Token:</p>
                  <pre className="bg-white p-3 rounded border overflow-x-auto text-sm">
                    {result.token}
                  </pre>
                </div>
                <div>
                  <p className="font-semibold mb-2">User Profile:</p>
                  <pre className="bg-white p-3 rounded border overflow-x-auto text-sm">
                    {JSON.stringify(result.profile, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div>
                <p className="font-semibold mb-2">Error:</p>
                <pre className="bg-white p-3 rounded border overflow-x-auto text-sm text-red-600">
                  {result.error}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
