
import React from 'react';
import { Order, UserRole, OrderStatus } from '../types';
import OrderCard from './OrderCard';
import { ShoppingBag, Users } from 'lucide-react';

interface KitchenDashboardProps {
  orders: Order[];
  role: UserRole;
  onUpdateDelivery: (id: string, isDelivered: boolean) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  currentTime: Date;
}

const KitchenDashboard: React.FC<KitchenDashboardProps> = ({ 
  orders, 
  role, 
  onUpdateDelivery, 
  onUpdateStatus,
  currentTime 
}) => {
  if (orders.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center opacity-50 space-y-4">
        <ShoppingBag size={64} />
        <p className="text-xl font-medium">All orders delivered!</p>
        <p className="text-sm">Enjoy the quiet while it lasts...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          Outstanding Queue
          <span className="ml-2 px-3 py-1 bg-indigo-600 rounded-full text-xs font-black uppercase">
            {orders.length} ACTIVE
          </span>
        </h2>
        <div className="text-sm text-slate-400">
          Showing only undelivered items
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {orders.map((order, index) => (
          <OrderCard 
            key={order.id}
            order={order}
            queueNumber={index + 1}
            role={role}
            onUpdateDelivery={onUpdateDelivery}
            onUpdateStatus={onUpdateStatus}
            currentTime={currentTime}
          />
        ))}
      </div>
    </div>
  );
};

export default KitchenDashboard;
