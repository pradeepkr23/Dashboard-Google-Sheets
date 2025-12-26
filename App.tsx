
import React, { useState, useEffect, useCallback } from 'react';
import { Order, UserRole, OrderStatus, SyncStatus } from './types';
import KitchenDashboard from './components/KitchenDashboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import RoleSwitcher from './components/RoleSwitcher';
import { getKitchenInsights } from './services/geminiService';
import { fetchOrdersFromSheet, updateOrderInSheet } from './services/sheetService';
import { 
  LayoutDashboard, 
  BarChart3, 
  ChefHat, 
  AlertCircle,
  Clock,
  RefreshCcw,
  Settings,
  HelpCircle,
  ExternalLink,
  ClipboardCheck
} from 'lucide-react';

const App: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [role, setRole] = useState<UserRole>('Staff');
  const [activeTab, setActiveTab] = useState<'kds' | 'analytics'>('kds');
  const [webhookUrl, setWebhookUrl] = useState<string>(localStorage.getItem('n8n_webhook') || '');
  const [aiInsight, setAiInsight] = useState<string>("Syncing PKR Kitchen Cloud...");
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState(false);

  const loadData = useCallback(async () => {
    setIsSyncing(true);
    const sheetData = await fetchOrdersFromSheet();
    if (sheetData.length > 0) {
      setOrders(prev => {
        return sheetData.map(newOrder => {
          const existing = prev.find(p => p.id === newOrder.id);
          return existing ? { ...newOrder, syncStatus: existing.syncStatus } : newOrder;
        });
      });
    }
    setLoading(false);
    setIsSyncing(false);
  }, []);

  useEffect(() => {
    loadData();
    const syncInterval = setInterval(loadData, 10000);
    const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => { clearInterval(syncInterval); clearInterval(clockTimer); };
  }, [loadData]);

  useEffect(() => {
    localStorage.setItem('n8n_webhook', webhookUrl);
  }, [webhookUrl]);

  useEffect(() => {
    const fetchInsights = async () => {
      const undelivered = orders.filter(o => o.delivered === 'No');
      if (undelivered.length > 0) {
        const insight = await getKitchenInsights(undelivered);
        setAiInsight(insight);
      }
    };
    if (orders.length > 0) fetchInsights();
  }, [orders.length]);

  const handleUpdateDelivery = useCallback(async (id: string, isDelivered: boolean) => {
    const status = isDelivered ? 'Yes' : 'No';
    const targetOrder = orders.find(o => o.id === id);
    if (!targetOrder) return;

    if (!webhookUrl) {
      alert("Please enter your n8n Webhook URL in Settings.");
      setShowSettings(true);
      return;
    }

    setOrders(prev => prev.map(o => o.id === id ? { ...o, syncStatus: 'syncing' } : o));

    const success = await updateOrderInSheet(targetOrder, status, webhookUrl);

    if (success) {
      setOrders(prev => prev.map(o => 
        o.id === id ? { ...o, delivered: status, syncStatus: 'success' } : o
      ));
      setTimeout(loadData, 2000);
    } else {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, syncStatus: 'error' } : o));
      alert("Sync Failed: Check your n8n webhook URL and ensure it is active.");
    }

    setTimeout(() => {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, syncStatus: 'idle' } : o));
    }, 3000);
  }, [orders, webhookUrl, loadData]);

  const handleUpdateStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders(prev => prev.map(order => order.id === id ? { ...order, status } : order));
  }, []);

  const undeliveredOrders = orders.filter(o => o.delivered === 'No')
    .sort((a, b) => new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime());

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
            <ChefHat className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase">PKR Cloud Dashboard</h1>
            <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase">Live Order Management</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <nav className="flex bg-slate-800/50 p-1 rounded-xl border border-white/5">
            <button onClick={() => setActiveTab('kds')} className={`flex items-center gap-2 px-5 py-2 rounded-lg transition-all ${activeTab === 'kds' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              <LayoutDashboard size={18} />
              <span className="text-xs font-black uppercase tracking-widest">Orders</span>
            </button>
            <button onClick={() => setActiveTab('analytics')} className={`flex items-center gap-2 px-5 py-2 rounded-lg transition-all ${activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              <BarChart3 size={18} />
              <span className="text-xs font-black uppercase tracking-widest">Analytics</span>
            </button>
          </nav>
          
          <div className="flex items-center gap-3">
            {role === 'Owner' && (
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2.5 rounded-xl transition-all border ${showSettings ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-800/50 text-slate-400 border-white/5 hover:text-white'}`}
              >
                <Settings size={20} />
              </button>
            )}
            <RoleSwitcher role={role} setRole={setRole} />
          </div>
        </div>
      </header>

      {showSettings && role === 'Owner' && (
        <div className="bg-slate-900 border-b border-white/10 p-8 animate-in slide-in-from-top duration-500">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <RefreshCcw size={14} className="animate-spin-slow" />
                Webhook Integration
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">n8n Production URL</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      placeholder="https://your-n8n-instance.com/webhook/..."
                      className="flex-grow bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                    <button 
                      onClick={() => setShowSettings(false)}
                      className="px-6 py-3 bg-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500 transition-all shadow-lg active:scale-95"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-6 border border-white/5 space-y-4 shadow-inner">
              <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                <ClipboardCheck size={16} className="text-emerald-400" />
                Mapping Strategy for n8n
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed font-medium">
                To update the correct row in your Google Sheet, configure your n8n <strong>Google Sheets Node</strong> as follows:
              </p>
              <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                <div className="bg-slate-900 p-2 rounded border border-white/5">
                  <span className="text-slate-500 block mb-1">Lookup Column</span>
                  <span className="text-emerald-400">Customer Name</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-white/5">
                  <span className="text-slate-500 block mb-1">Lookup Value</span>
                  <span className="text-indigo-400">{"{{ $json['Customer Name'] }}"}</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-white/5">
                  <span className="text-slate-500 block mb-1">Update Column</span>
                  <span className="text-emerald-400">Delivered</span>
                </div>
                <div className="bg-slate-900 p-2 rounded border border-white/5">
                  <span className="text-slate-500 block mb-1">Update Value</span>
                  <span className="text-indigo-400">Yes</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 italic">Mapping is based on Table Number + Customer Name for high accuracy.</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-indigo-600/10 border-b border-indigo-500/20 px-6 py-2 flex items-center gap-4">
        <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
          <AlertCircle size={14} />
          Kitchen Intelligence:
        </div>
        <p className="text-xs text-indigo-100/60 italic font-medium truncate tracking-tight uppercase">"{aiInsight}"</p>
        <div className="ml-auto flex items-center gap-3 text-[10px] text-slate-600 font-black uppercase tracking-widest">
          {isSyncing && <RefreshCcw size={10} className="animate-spin text-indigo-500" />}
          Network: {isSyncing ? 'Syncing...' : 'Connected'}
        </div>
      </div>

      <main className="flex-grow p-6 overflow-auto">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center space-y-6">
             <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
             <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Establishing Sheet Feed</p>
          </div>
        ) : activeTab === 'kds' ? (
          <KitchenDashboard 
            orders={undeliveredOrders} 
            role={role} 
            onUpdateDelivery={handleUpdateDelivery}
            onUpdateStatus={handleUpdateStatus}
            currentTime={currentTime}
          />
        ) : (
          <AnalyticsDashboard orders={orders} />
        )}
      </main>

      <footer className="bg-slate-900/80 backdrop-blur-md border-t border-white/5 px-6 py-3 flex justify-between items-center text-[10px] text-slate-500 font-black uppercase tracking-[0.1em]">
        <div className="flex gap-8">
          <div className="flex items-center gap-2">
            <span className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-indigo-400 animate-ping' : 'bg-green-500'}`}></span>
            <span>Cloud Sync: Active</span>
          </div>
          <div>Pending Queue: <span className="text-white">{undeliveredOrders.length}</span></div>
          <div>Daily Traffic: <span className="text-white">{orders.length}</span></div>
        </div>
        <div className="flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-lg border border-white/5">
          <Clock size={12} className="text-indigo-400" />
          <span className="font-mono text-white tracking-normal">{currentTime.toLocaleTimeString([], { hour12: false })}</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
