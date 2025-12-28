import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import clsx from 'clsx';

const OrderList = () => {
  const { data } = useData();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  // Group orders by status
  const ordersByStatus = (status) => {
    return data.orders.filter(o => o.status_code === status && 
      (o.order_number.toLowerCase().includes(filter.toLowerCase()) || 
       o.product_code.toLowerCase().includes(filter.toLowerCase()))
    );
  };

  const StatusColumn = ({ title, status, color }) => {
    const orders = ordersByStatus(status);
    return (
      <div className="min-w-[300px] bg-slate-800/50 rounded-lg p-3 mx-2 h-full flex flex-col">
        <h3 className={clsx("font-bold mb-3 pb-2 border-b flex justify-between items-center", `border-${color}-500 text-${color}-400`)}>
           {title} <span className="bg-slate-700 px-2 py-0.5 rounded text-xs text-white">{orders.length}</span>
        </h3>
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {orders.map(order => (
            <div 
              key={order.order_id} 
              onClick={() => navigate(`/orders/${order.order_id}`)}
              className="bg-slate-700/50 p-3 rounded border border-slate-600 hover:border-blue-500 cursor-pointer transition shadow-sm group"
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-mono font-bold text-white">{order.order_number}</span>
                <span className="text-xs text-slate-400 bg-slate-800 px-1 rounded">{order.priority}</span>
              </div>
              <div className="text-sm text-slate-300 mb-2">{order.product_code}</div>
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Qty: {order.quantity}</span>
                <span>{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {orders.length === 0 && <div className="text-slate-500 text-center text-sm py-4 italic">No orders</div>}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 h-[calc(100vh-64px)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">İş Emirleri</h1>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Ara..." 
              className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <button 
            onClick={() => navigate('/orders/new')}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition"
          >
            <Plus className="h-4 w-4" /> Yeni İş Emri
          </button>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-4 h-full">
        {/* Simplified Columns for Demo */}
        <StatusColumn title="Kit Bekliyor" status="KIT_BEKLIYOR" color="yellow" />
        <StatusColumn title="Kit Dağıtıldı" status="KIT_DAGITILDI" color="blue" />
        <StatusColumn title="Montajda" status="MONTAJDA" color="indigo" />
        <StatusColumn title="Ara Kontrol" status="ARA_KONTROL" color="purple" />
        <StatusColumn title="Final Montaj" status="FINAL_MONTAJ" color="orange" />
        <StatusColumn title="Tamamlandı" status="TAMAMLANDI" color="green" />
      </div>
    </div>
  );
};

export default OrderList;
