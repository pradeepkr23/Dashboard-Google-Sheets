import React, { useMemo } from 'react';
import { Order, UserRole, OrderStatus } from '../types';
import { Clock, Utensils, CheckCircle2, MoreHorizontal, User, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface OrderCardProps {
  order: Order;
  queueNumber: number;
  role: UserRole;
  onUpdateDelivery: (id: string, isDelivered: boolean) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  currentTime: Date;
}

const OrderCard: React.FC<OrderCardProps> = ({ 
  order, 
  queueNumber, 
  role, 
  onUpdateDelivery, 
  currentTime 
}) => {
  const waitMinutes = useMemo(() => {
    const start = new Date(order.orderDate).getTime();
    const now = currentTime.getTime();
    return Math.floor((now - start) / 60000);
  }, [order.orderDate, currentTime]);

  const getWaitColor = (minutes: number) => {
    if (minutes > 30) return 'text-red-400 bg-red-950/30 border-red-900/50';
    if (minutes > 15) return 'text-yellow-400 bg-yellow-950/30 border-yellow-900/50';
    return 'text-emerald-400 bg-emerald-950/30 border-emerald-900/50';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl transition-all hover:border-indigo-500/50 flex flex-col group">
      <div className="p-4 border-b border-slate-800 flex justify-between items-start bg-slate-900/50">
        <div className="flex gap-3">
          <div className="h-10 w-10 bg-indigo-600 border border-indigo-400/30 rounded-lg flex items-center justify-center font-black text-white shadow-lg">
            {queueNumber}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-widest mb-0.5">
              <User size={10} />
              {order.customerName}
            </div>
            <div className="text-lg font-bold text-white">Table {order.tableNumber}</div>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 text-[9px] font-black uppercase tracking-tighter border border-slate-700">
          In Queue
        </div>
      </div>

      <div className="p-5 flex-grow space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors leading-tight">
              {order.foodItem}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-indigo-400 font-black text-sm uppercase tracking-wider">Quantity: {order.quantity}</span>
            </div>
          </div>
          <div className="p-2 bg-slate-800 rounded-lg">
            <Utensils className="text-indigo-400" size={20} />
          </div>
        </div>

        <div className={`p-3 rounded-xl border-2 flex items-center justify-between shadow-inner ${getWaitColor(waitMinutes)}`}>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-black opacity-70">Waiting Since</span>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Clock size={14} />
              {new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <div className="text-right">
             <span className="text-2xl font-black">{Math.max(0, waitMinutes)}</span>
             <span className="text-xs font-bold ml-1">min</span>
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800">
        {role === 'Staff' ? (
          <button 
            onClick={() => onUpdateDelivery(order.id, true)}
            disabled={order.syncStatus === 'syncing'}
            className={`w-full py-4 rounded-xl text-white text-sm font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 ${
              order.syncStatus === 'error' ? 'bg-red-600' : 
              order.syncStatus === 'success' ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/20'
            }`}
          >
            {order.syncStatus === 'syncing' ? (
              <Loader2 size={18} className="animate-spin" />
            ) : order.syncStatus === 'success' ? (
              <CheckCircle size={18} />
            ) : order.syncStatus === 'error' ? (
              <AlertCircle size={18} />
            ) : (
              <CheckCircle2 size={18} />
            )}
            {order.syncStatus === 'syncing' ? 'Updating Sheet...' : 
             order.syncStatus === 'success' ? 'Confirmed' : 
             order.syncStatus === 'error' ? 'Sync Failed' : 'Mark Delivered'}
          </button>
        ) : (
          <div className="w-full flex items-center justify-between text-[10px] text-slate-500 font-black uppercase tracking-widest py-2 px-1">
            <span>Owner View Only</span>
            <MoreHorizontal size={14} />
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderCard;