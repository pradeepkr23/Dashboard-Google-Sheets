
import React, { useMemo } from 'react';
import { Order } from '../types';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { TrendingUp, IndianRupee, UtensilsCrossed, Calendar } from 'lucide-react';

interface AnalyticsDashboardProps {
  orders: Order[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ orders }) => {
  const dailyStats = useMemo(() => {
    const stats: Record<string, { count: number; revenue: number; timestamp: number }> = {};
    
    orders.forEach(o => {
      const d = new Date(o.orderDate);
      if (isNaN(d.getTime())) return;

      const dateKey = d.toISOString().split('T')[0];
      
      if (!stats[dateKey]) {
        stats[dateKey] = { 
          count: 0, 
          revenue: 0, 
          timestamp: d.getTime() 
        };
      }
      stats[dateKey].count += 1;
      stats[dateKey].revenue += o.quantity * 15; 
    });

    return Object.entries(stats)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([dateKey, val]) => {
        const d = new Date(dateKey);
        return {
          date: d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' }),
          count: val.count,
          revenue: val.revenue
        };
      });
  }, [orders]);

  const itemPopularity = useMemo(() => {
    const items: Record<string, number> = {};
    orders.forEach(o => {
      items[o.foodItem] = (items[o.foodItem] || 0) + o.quantity;
    });
    return Object.entries(items)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [orders]);

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black flex items-center gap-3">
          Performance Analytics
          <span className="px-2 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] rounded-lg uppercase border border-indigo-500/20 tracking-widest">
            Cloud Monitor
          </span>
        </h2>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-bold uppercase">
          <Calendar size={14} />
          Current Period
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl border-b-4 border-b-emerald-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-black uppercase tracking-widest">Total Orders</span>
            <div className="p-2 bg-emerald-500/10 rounded-lg"><TrendingUp size={16} className="text-emerald-500" /></div>
          </div>
          <div className="text-4xl font-black text-white">{orders.length}</div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl border-b-4 border-b-indigo-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-black uppercase tracking-widest">Est. Revenue</span>
            <div className="p-2 bg-indigo-500/10 rounded-lg"><IndianRupee size={16} className="text-indigo-500" /></div>
          </div>
          <div className="text-4xl font-black text-white">₹{orders.reduce((acc, curr) => acc + (curr.quantity * 15), 0).toLocaleString()}</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl border-b-4 border-b-amber-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-500 text-xs font-black uppercase tracking-widest">Most Ordered</span>
            <div className="p-2 bg-amber-500/10 rounded-lg"><UtensilsCrossed size={16} className="text-amber-500" /></div>
          </div>
          <div className="text-2xl font-black text-white truncate uppercase">{itemPopularity[0]?.name || '---'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl h-[450px]">
          <h3 className="text-xs font-black uppercase tracking-widest mb-10 text-slate-400">Daily Order Volume</h3>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={dailyStats}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="date" stroke="#475569" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} dy={10} />
              <YAxis stroke="#475569" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl h-[450px]">
          <h3 className="text-xs font-black uppercase tracking-widest mb-10 text-slate-400">Inventory Popularity</h3>
          <div className="flex flex-col md:flex-row h-full">
            <div className="w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="85%">
                <PieChart>
                  <Pie
                    data={itemPopularity}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={105}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {itemPopularity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 flex flex-col justify-center space-y-5 p-6 bg-slate-950/40 rounded-3xl border border-white/5">
              {itemPopularity.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                    <span className="text-[10px] font-black text-slate-300 truncate max-w-[140px] uppercase tracking-wider">{item.name}</span>
                  </div>
                  <span className="text-xs font-black text-white">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
