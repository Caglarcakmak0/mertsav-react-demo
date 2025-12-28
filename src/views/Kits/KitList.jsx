import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { Package, CheckCircle, AlertOctagon, Truck } from 'lucide-react';
import clsx from 'clsx';

const KitList = () => {
  const { data, addKit, updateKit, updateOrderStatus } = useData();
  const { user } = useAuth();
  
  // Orders waiting for kits
  const waitingOrders = data.orders.filter(o => o.status_code === 'KIT_BEKLIYOR');
  
  const createKit = (order) => {
      addKit({
          kit_number: `K-${order.order_number}`,
          order_id: order.order_id,
          created_by: user.user_id,
          missing_items: ''
      });
  };

  const getKitForOrder = (orderId) => data.kits.find(k => k.order_id === orderId);

  const updateKitStatus = (kit, status) => {
      updateKit(kit.kit_id, { status });
      if (status === 'DAGITILDI') {
          updateOrderStatus(kit.order_id, 'KIT_DAGITILDI', user.user_id);
      }
  };

  return (
    <div className="p-6">
       <h1 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
         <Package className="h-6 w-6 text-yellow-400" />
         Malzeme Kitleri (Tedarik)
       </h1>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Waiting List */}
           <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
               <h2 className="text-xl font-bold mb-4 text-orange-400">Kit Bekleyen İş Emirleri</h2>
               <div className="space-y-4">
                   {waitingOrders.map(order => {
                       const kit = getKitForOrder(order.order_id);
                       return (
                           <div key={order.order_id} className="bg-slate-700 p-4 rounded-lg flex justify-between items-center">
                               <div>
                                   <div className="font-bold text-white">{order.order_number}</div>
                                   <div className="text-sm text-slate-400">{order.product_code} ({order.quantity} adet)</div>
                               </div>
                               {!kit ? (
                                   <button 
                                     onClick={() => createKit(order)}
                                     className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded text-sm"
                                   >
                                     Başlat
                                   </button>
                               ) : (
                                   <div className="text-sm text-yellow-500 font-bold">Hazırlanıyor...</div>
                               )}
                           </div>
                       );
                   })}
                   {waitingOrders.length === 0 && <div className="text-slate-500 italic">Bekleyen iş emri yok.</div>}
               </div>
           </div>

           {/* Active Kits */}
           <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
               <h2 className="text-xl font-bold mb-4 text-blue-400">Aktif Kit İşlemleri</h2>
               <div className="space-y-4">
                   {data.kits.filter(k => k.status !== 'DAGITILDI').map(kit => {
                       const order = data.orders.find(o => o.order_id === kit.order_id);
                       return (
                           <div key={kit.kit_id} className="bg-slate-700 p-4 rounded-lg border-l-4 border-blue-500">
                               <div className="flex justify-between mb-2">
                                   <span className="font-mono text-white font-bold">{kit.kit_number}</span>
                                   <span className={clsx("text-xs px-2 py-0.5 rounded", {
                                       'bg-yellow-500/20 text-yellow-400': kit.status === 'HAZIRLANIYOR',
                                       'bg-green-500/20 text-green-400': kit.status === 'TAM',
                                       'bg-red-500/20 text-red-400': kit.status === 'EKSIK'
                                   })}>{kit.status}</span>
                               </div>
                               <p className="text-sm text-slate-300 mb-3">İş Emri: {order?.order_number}</p>
                               
                               <div className="flex gap-2">
                                   <button onClick={() => updateKitStatus(kit, 'EKSIK')} className="flex-1 bg-slate-800 hover:bg-red-900/50 text-red-400 py-1 rounded text-xs flex justify-center items-center gap-1">
                                       <AlertOctagon className="h-3 w-3" /> Eksik
                                   </button>
                                   <button onClick={() => updateKitStatus(kit, 'TAM')} className="flex-1 bg-slate-800 hover:bg-green-900/50 text-green-400 py-1 rounded text-xs flex justify-center items-center gap-1">
                                       <CheckCircle className="h-3 w-3" /> Tamamla
                                   </button>
                                   {kit.status === 'TAM' && (
                                       <button onClick={() => updateKitStatus(kit, 'DAGITILDI')} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-1 rounded text-xs flex justify-center items-center gap-1">
                                           <Truck className="h-3 w-3" /> Dağıt
                                       </button>
                                   )}
                               </div>
                           </div>
                       );
                   })}
                   {data.kits.filter(k => k.status !== 'DAGITILDI').length === 0 && <div className="text-slate-500 italic">Hazırlanan kit yok.</div>}
               </div>
           </div>
       </div>
    </div>
  );
};

export default KitList;
