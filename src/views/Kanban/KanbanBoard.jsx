import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Plus, RefreshCw, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

const KANBAN_STATUSES = [
  { code: 'KIT_BEKLIYOR', name: 'Kit Bekliyor', color: 'yellow' },
  { code: 'MONTAJDA', name: 'Montajda', color: 'blue' },
  { code: 'ARA_KONTROL', name: 'Ara Kontrol', color: 'cyan' },
  { code: 'FINAL_BEKLIYOR', name: 'Final Bekliyor', color: 'orange' },
  { code: 'FINAL_MONTAJ', name: 'Final Montaj', color: 'purple' },
  { code: 'HOLD', name: 'HOLD', color: 'red' }
];

const KanbanBoard = () => {
  const { data } = useData();
  const navigate = useNavigate();

  // Filter active orders (not completed)
  const activeOrders = data.orders.filter(o => o.status_code !== 'TAMAMLANDI');

  // Get orders by status
  const getOrdersByStatus = (statusCode) => {
    return activeOrders
      .filter(o => o.status_code === statusCode)
      .sort((a, b) => {
        // Priority 1 (ACİL) first
        if (a.priority === 1 && b.priority !== 1) return -1;
        if (b.priority === 1 && a.priority !== 1) return 1;
        return new Date(a.created_at) - new Date(b.created_at);
      });
  };

  // Calculate WIP per cell
  const getWIPByCell = () => {
    const wipStatuses = ['MONTAJDA', 'ARA_KONTROL', 'FINAL_MONTAJ', 'FONKSIYON_TEST', 'REWORK'];
    const wipOrders = data.orders.filter(o => wipStatuses.includes(o.status_code));
    
    return data.cells.map(cell => {
      const currentWip = wipOrders.filter(o => o.cell_id === cell.cell_id).length;
      return {
        ...cell,
        current_wip: currentWip,
        status: currentWip >= cell.wip_limit ? 'over' : currentWip >= cell.wip_limit * 0.8 ? 'warning' : 'ok'
      };
    });
  };

  const cellsWIP = getWIPByCell();

  // Get cell info for an order
  const getCell = (cellId) => data.cells.find(c => c.cell_id === cellId);

  // Get kit status for an order
  const getKit = (orderId) => data.kits.find(k => k.order_id === orderId);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <LayoutGrid className="h-6 w-6 text-indigo-400" />
          Akış (Kanban)
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/orders/new')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="h-4 w-4" /> Yeni İş Emri
          </button>
          <button
            onClick={() => window.location.reload()}
            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <RefreshCw className="h-4 w-4" /> Yenile
          </button>
        </div>
      </div>

      {/* WIP Limits Summary */}
      <div className="bg-slate-800 rounded-lg p-4 mb-6 border border-slate-700">
        <h3 className="text-sm font-medium text-slate-400 mb-3">WIP Limitleri (İş İstasyonu Bazında)</h3>
        <div className="flex flex-wrap gap-3">
          {cellsWIP.map(cell => (
            <div key={cell.cell_id} className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg">
              <span className="text-sm font-medium text-slate-300">{cell.cell_code}:</span>
              <span className={clsx("font-bold", {
                'text-red-400': cell.status === 'over',
                'text-yellow-400': cell.status === 'warning',
                'text-green-400': cell.status === 'ok'
              })}>
                {cell.current_wip} / {cell.wip_limit}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '60vh' }}>
        {KANBAN_STATUSES.map(status => {
          const orders = getOrdersByStatus(status.code);
          
          return (
            <div 
              key={status.code} 
              className="flex-shrink-0 w-72 bg-slate-800/50 rounded-lg border border-slate-700"
            >
              {/* Column Header */}
              <div className="p-3 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={clsx("w-3 h-3 rounded-full", {
                    'bg-yellow-500': status.color === 'yellow',
                    'bg-blue-500': status.color === 'blue',
                    'bg-cyan-500': status.color === 'cyan',
                    'bg-orange-500': status.color === 'orange',
                    'bg-purple-500': status.color === 'purple',
                    'bg-red-500': status.color === 'red'
                  })} />
                  <span className="font-medium text-white">{status.name}</span>
                </div>
                <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-sm font-mono">
                  {orders.length}
                </span>
              </div>

              {/* Cards */}
              <div className="p-2 space-y-2 max-h-[calc(60vh-60px)] overflow-y-auto">
                {orders.map(order => {
                  const cell = getCell(order.cell_id);
                  const kit = getKit(order.order_id);
                  const isUrgent = order.priority === 1;
                  const kitIncomplete = kit && kit.status !== 'TAM' && kit.status !== 'DAGITILDI';

                  return (
                    <div
                      key={order.order_id}
                      onClick={() => navigate(`/orders/${order.order_id}`)}
                      className={clsx(
                        "bg-slate-800 p-3 rounded-lg border cursor-pointer transition hover:border-blue-500 hover:shadow-lg",
                        isUrgent ? "border-red-500/50" : "border-slate-600"
                      )}
                    >
                      {/* Card Header */}
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-mono font-bold text-white text-sm">
                          {order.order_number}
                        </span>
                        {isUrgent && (
                          <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded border border-red-500/30 font-bold">
                            ACİL
                          </span>
                        )}
                      </div>

                      {/* Card Details */}
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between text-slate-400">
                          <span>İş İstasyonu:</span>
                          <span className="text-slate-200 font-medium">{cell?.cell_code || '-'}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Adet:</span>
                          <span className="text-slate-200 font-medium">{order.quantity}</span>
                        </div>
                        {kitIncomplete && (
                          <div className="flex items-center gap-1 text-yellow-400 mt-2">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Kit eksik</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {orders.length === 0 && (
                  <div className="text-center text-slate-500 py-8 text-sm">
                    Bu durumda iş yok
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KanbanBoard;
