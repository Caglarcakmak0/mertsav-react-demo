import { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, Activity, AlertTriangle, CheckCircle, 
  Clock, AlertOctagon, ArrowRight
} from 'lucide-react';
import clsx from 'clsx';

const Dashboard = () => {
  const { data } = useData();
  const navigate = useNavigate();
  const [bottleneckNote, setBottleneckNote] = useState(localStorage.getItem('dashboard_note') || '');

  // --- Calculate Stats ---
  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    
    const openOrders = data.orders.filter(o => o.status_code !== 'TAMAMLANDI');
    const holdCount = data.orders.filter(o => o.status_code === 'HOLD').length;
    const wipCount = data.orders.filter(o => ['MONTAJDA', 'ARA_KONTROL', 'FINAL_MONTAJ', 'FONKSIYON_TEST', 'REWORK'].includes(o.status_code)).length;
    const kitWaiting = data.orders.filter(o => o.status_code === 'KIT_BEKLIYOR').length;
    const openNCR = data.ncr ? data.ncr.filter(n => n.status === 'ACIK').length : 0;
    
    // Completed Today logic might need 'completed_at' timestamp check on orders
    // Assuming we check 'updated_at' for 'TAMAMLANDI' status for now as approximation or if we had a field
    const completedToday = data.orders.filter(o => o.status_code === 'TAMAMLANDI' && o.updated_at?.startsWith(today)).length;

    // On-Time Calculation
    const onTimePercent = openOrders.length > 0 
        ? Math.max(0, 100 - (holdCount * 10) - (kitWaiting * 7)) 
        : 100;

    return {
        openOrdersCount: openOrders.length,
        holdCount,
        wipCount,
        kitWaiting,
        openNCR,
        completedToday,
        onTimePercent: Math.round(onTimePercent)
    };
  }, [data.orders, data.ncr]);

  // --- Recent Orders ---
  const recentOrders = useMemo(() => {
    return [...data.orders]
        .filter(o => o.status_code !== 'TAMAMLANDI')
        .sort((a, b) => {
            // Sort by Priority (ACIL=1 first) then Date
            if (a.priority === 'ACIL' && b.priority !== 'ACIL') return -1;
            if (a.priority !== 'ACIL' && b.priority === 'ACIL') return 1;
            return new Date(b.created_at) - new Date(a.created_at);
        })
        .slice(0, 10);
  }, [data.orders]);

  // --- Cell Stats ---
  const cellStats = useMemo(() => {
      const today = new Date().toISOString().slice(0, 10);
      return data.cells.map(cell => {
          const currentWip = data.orders.filter(o => 
              o.cell_id === cell.cell_id && 
              ['MONTAJDA', 'ARA_KONTROL', 'FINAL_MONTAJ', 'FONKSIYON_TEST', 'REWORK'].includes(o.status_code)
          ).length;

          // Approx. completed today per cell
          const todayOutput = data.orders.filter(o => 
             o.cell_id === cell.cell_id && 
             o.status_code === 'TAMAMLANDI' && 
             o.updated_at?.startsWith(today)
          ).length;

          return { ...cell, currentWip, todayOutput };
      });
  }, [data.cells, data.orders]);

  const saveNote = (e) => {
      e.preventDefault();
      localStorage.setItem('dashboard_note', bottleneckNote);
      alert('Not kaydedildi');
  };

  return (
    <div className="p-6 text-slate-100">
      <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
              <Activity className="text-blue-500" /> 
              Dashboard <span className="text-sm font-normal text-slate-400 ml-2 hidden sm:inline">Genel Görünüm</span>
          </h1>
          <div className="flex gap-2">
              <span className={clsx("px-3 py-1 rounded-full text-sm font-bold border", 
                  stats.onTimePercent >= 80 ? "bg-green-500/10 border-green-500 text-green-400" : 
                  stats.onTimePercent >= 50 ? "bg-yellow-500/10 border-yellow-500 text-yellow-400" : 
                  "bg-red-500/10 border-red-500 text-red-400")}>
                  On-Time: %{stats.onTimePercent}
              </span>
              <span className={clsx("px-3 py-1 rounded-full text-sm font-bold border", 
                  stats.wipCount <= 10 ? "bg-blue-500/10 border-blue-500 text-blue-400" : "bg-orange-500/10 border-orange-500 text-orange-400")}>
                  WIP: {stats.wipCount}
              </span>
          </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-start mb-2">
                  <div className="text-slate-400 text-sm font-medium">Açık İş Emri</div>
                  <Briefcase className="h-5 w-5 text-blue-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.openOrdersCount}</div>
              <div className="text-xs text-orange-400 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Kit Bekleyen: {stats.kitWaiting}
              </div>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                  <div className="text-slate-400 text-sm font-medium">Akışta (WIP)</div>
                  <Activity className="h-5 w-5 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.wipCount}</div>
              <div className="text-xs text-slate-400">Montaj / Ara / Final</div>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                  <div className="text-slate-400 text-sm font-medium">HOLD / NCR</div>
                  <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.holdCount}</div>
              <div className="text-xs text-red-300 flex items-center gap-1">
                  <AlertOctagon className="h-3 w-3" /> Açık NCR: {stats.openNCR}
              </div>
          </div>

          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                  <div className="text-slate-400 text-sm font-medium">Bugün Tamamlanan</div>
                  <CheckCircle className="h-5 w-5 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-white mb-1">{stats.completedToday}</div>
              <div className="text-xs text-green-400">Başarılı</div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Recent Orders */}
          <div className="lg:col-span-2 bg-slate-800 rounded-xl border border-slate-700 p-6">
              <h3 className="text-lg font-bold mb-4 text-white">Açık İşler (Son 10)</h3>
              <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                      <thead>
                          <tr className="text-slate-400 border-b border-slate-700">
                              <th className="pb-3 pl-2">İş Emri</th>
                              <th className="pb-3">Durum</th>
                              <th className="pb-3">İstasyon</th>
                              <th className="pb-3 text-right pr-2">Adet</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700">
                          {recentOrders.map(order => {
                              const cell = data.cells.find(c => c.cell_id === order.cell_id);
                              return (
                                  <tr 
                                    key={order.order_id} 
                                    onClick={() => navigate(`/orders/${order.order_id}`)}
                                    className="hover:bg-slate-700/50 cursor-pointer transition"
                                  >
                                      <td className="py-3 pl-2">
                                          <div className="font-bold text-white">{order.order_number}</div>
                                          {order.priority === 'ACIL' && <span className="text-xs font-bold text-red-500">ACİL</span>}
                                      </td>
                                      <td className="py-3">
                                          <span className={clsx("px-2 py-0.5 rounded text-xs", {
                                              'bg-yellow-500/20 text-yellow-500': ['KIT_BEKLIYOR', 'REWORK'].includes(order.status_code),
                                              'bg-red-500/20 text-red-500': order.status_code === 'HOLD',
                                              'bg-blue-500/20 text-blue-400': ['MONTAJDA','FINAL_MONTAJ'].includes(order.status_code),
                                              'bg-green-500/20 text-green-400': order.status_code === 'TAMAMLANDI',
                                              'bg-slate-700 text-slate-300': !['KIT_BEKLIYOR', 'REWORK', 'HOLD', 'MONTAJDA', 'FINAL_MONTAJ', 'TAMAMLANDI'].includes(order.status_code)
                                          })}>
                                              {order.status_code}
                                          </span>
                                      </td>
                                      <td className="py-3 text-slate-300">{cell?.cell_code}</td>
                                      <td className="py-3 text-right font-bold text-white pr-2">{order.quantity}</td>
                                  </tr>
                              );
                          })}
                          {recentOrders.length === 0 && (
                              <tr><td colSpan="4" className="py-4 text-center text-slate-500">Açık iş emri yok.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>

          {/* Right Column: Cell Status & Note */}
          <div className="space-y-6">
              <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                  <h3 className="text-lg font-bold mb-4 text-white">İstasyon WIP Durumu</h3>
                  <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                          <thead>
                               <tr className="text-slate-400 border-b border-slate-700">
                                   <th className="pb-2 text-left">Hat</th>
                                   <th className="pb-2 text-center">WIP</th>
                                   <th className="pb-2 text-center">Limit</th>
                                   <th className="pb-2 text-right">Bugün</th>
                               </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-700">
                              {cellStats.map(cell => (
                                  <tr key={cell.cell_id}>
                                      <td className="py-2">
                                          <div className="font-bold text-white">{cell.cell_code}</div>
                                          <div className="text-xs text-slate-500 truncate max-w-[100px]">{cell.cell_name}</div>
                                      </td>
                                      <td className="py-2 text-center">
                                          <span className={clsx("px-2 py-0.5 rounded text-xs font-bold", 
                                              cell.currentWip >= cell.wip_limit ? "bg-red-500/20 text-red-400" : 
                                              cell.currentWip >= (cell.wip_limit * 0.8) ? "bg-yellow-500/20 text-yellow-400" : 
                                              "bg-green-500/20 text-green-400"
                                          )}>
                                              {cell.currentWip}
                                          </span>
                                      </td>
                                      <td className="py-2 text-center text-slate-500">{cell.wip_limit}</td>
                                      <td className="py-2 text-right">
                                          <span className="text-white font-bold">{cell.todayOutput}</span>
                                          <span className="text-slate-500 text-xs">/{cell.daily_target}</span>
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>

              <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                  <h3 className="text-sm font-bold mb-2 text-slate-400">Darboğaz / Üretim Notu</h3>
                  <form onSubmit={saveNote}>
                      <textarea 
                          className="w-full bg-slate-900 border border-slate-600 rounded p-3 text-sm text-white h-24 mb-3 focus:border-blue-500 outline-none"
                          placeholder="Örn: Kit gecikmesi, aparat arızası..."
                          value={bottleneckNote}
                          onChange={e => setBottleneckNote(e.target.value)}
                      />
                      <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded text-sm font-medium transition">
                          Notu Kaydet
                      </button>
                  </form>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
