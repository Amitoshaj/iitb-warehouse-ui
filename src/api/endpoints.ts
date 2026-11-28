import { apiClient } from './client';
import {
  User,
  Location,
  Pallet,
  Shuttle,
  WarehouseSummary,
  WarehouseHistory,
  AuditLog,
  LoadPalletRequest,
  UnloadPalletRequest,
  DashboardData,
  UserRole,
} from '../types';

export const authApi = {
  login: async (username: string, password: string): Promise<{ token: string; user: User }> => {
    const res = await apiClient.post('/api/auth/login/', { username, password });
    return res.data;
  },
  me: async (): Promise<User> => {
    const res = await apiClient.get('/api/auth/me/');
    return res.data;
  },
  logout: async (): Promise<void> => {
    await apiClient.post('/api/auth/logout/');
  },
};

export const warehouseApi = {
  getSummary: async (): Promise<WarehouseSummary> => {
    const res = await apiClient.get('/api/warehouse/');
    return res.data;
  },
  getLocations: async (): Promise<Location[]> => {
    const res = await apiClient.get('/api/warehouse/locations/');
    return res.data;
  },
};

export const palletsApi = {
  list: async (): Promise<Pallet[]> => {
    const res = await apiClient.get('/api/pallets/');
    return res.data;
  },
  load: async (payload: LoadPalletRequest): Promise<{ message: string; pallet: Pallet; location: Location }> => {
    const res = await apiClient.post('/api/pallets/load/', payload);
    return res.data;
  },
  unload: async (payload: UnloadPalletRequest): Promise<{ message: string; pallet: Pallet; location?: Location }> => {
    const res = await apiClient.post('/api/pallets/unload/', payload);
    return res.data;
  },
};

export const shuttleApi = {
  getStatus: async (): Promise<Shuttle> => {
    const res = await apiClient.get('/api/shuttle/');
    return res.data;
  },
};

export const dashboardApi = {
  getDashboard: async (): Promise<DashboardData> => {
    const res = await apiClient.get('/api/dashboard/');
    return res.data;
  },
  getHistory: async (): Promise<WarehouseHistory[]> => {
    const res = await apiClient.get('/api/dashboard/history/');
    return res.data;
  },
};

export const auditLogsApi = {
  getLogs: async (): Promise<AuditLog[]> => {
    const res = await apiClient.get('/api/logs/');
    return res.data;
  },
};

export const usersApi = {
  list: async (): Promise<User[]> => {
    const res = await apiClient.get('/api/users/');
    return res.data;
  },
  create: async (data: { username: string; email: string; password: string; role: UserRole }): Promise<User> => {
    const res = await apiClient.post('/api/users/', data);
    return res.data;
  },
  update: async (
    id: number,
    data: { role?: UserRole; password?: string; email?: string; is_active?: boolean }
  ): Promise<User> => {
    const res = await apiClient.patch(`/api/users/${id}/`, data);
    return res.data;
  },
  delete: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete(`/api/users/${id}/`);
    return res.data;
  },
};
