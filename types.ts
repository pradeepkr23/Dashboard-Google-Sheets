
export enum OrderStatus {
  PENDING = 'Pending',
  PREPARING = 'Preparing',
  COMPLETED = 'Completed'
}

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

export interface Order {
  id: string;
  customerName: string;
  foodItem: string;
  quantity: number;
  orderDate: string; // ISO string
  status: OrderStatus;
  tableNumber: string;
  delivered: 'Yes' | 'No';
  syncStatus?: SyncStatus;
}

export type UserRole = 'Owner' | 'Staff';

export interface AnalyticsData {
  date: string;
  count: number;
  revenue: number;
}
