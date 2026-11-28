export type UserRole = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  date_joined?: string;
}

export type PalletStatus = 'STORED' | 'UNLOADED';

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  location: number | null;
  location_code?: string;
  status: PalletStatus;
  loaded_at: string;
  unloaded_at?: string | null;
}

export interface Location {
  id: number;
  code: string;
  row: number;
  col: string;
  is_transfer_point: boolean;
  is_occupied: boolean;
  current_pallet: Pallet | null;
}

export interface Shuttle {
  id: number;
  identifier: string;
  status: string;
  battery_percentage: number;
  updated_at: string;
}

export interface WarehouseSummary {
  total_capacity: number;
  occupied_count: number;
  free_count: number;
  occupancy_percentage: number;
  pallet_count: number;
}

export interface WarehouseHistory {
  id: number;
  date: string;
  occupied_count: number;
  free_count: number;
  occupancy_percentage: number;
  total_pallets: number;
}

export interface AuditLog {
  id: number;
  action: string;
  user: number | null;
  username?: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface LoadPalletRequest {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: number;
  destination: string;
}

export interface UnloadPalletRequest {
  location_code?: string;
  pallet_number?: string;
}

export interface DashboardData {
  summary: WarehouseSummary;
  shuttle: Shuttle;
  recent_activity: AuditLog[];
}
