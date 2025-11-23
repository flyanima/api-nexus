import axios from 'axios';
import { useAuthStore } from '@/store/auth-store';

// 在 Docker 容器环境或生产环境中使用 backend 服务名
// 在本地开发环境中使用 localhost
const getApiBaseUrl = () => {
  // 如果是 Docker 环境（通过环境变量检测）
  if (process.env.DOCKER_ENV === 'true' || process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL || 'http://backend:4000';
  }
  // 本地开发环境
  return 'http://localhost:4000';
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
});

console.log('API Base URL:', api.defaults.baseURL);
console.log('Environment:', process.env.NODE_ENV);
console.log('Docker Env:', process.env.DOCKER_ENV);
console.log('NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  // 如果调用方已经显式传入了 Authorization 头（例如 login/register 后用新 token 调用 /auth/profile），
  // 就不要用全局 token 覆盖，避免出现“老用户 token 覆盖新 token” 的身份混淆问题。
  const hasExplicitAuthHeader = !!config.headers?.Authorization;

  if (token && !hasExplicitAuthHeader) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
