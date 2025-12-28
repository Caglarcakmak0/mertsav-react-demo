import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { Package, CheckCircle, AlertOctagon, Truck, Copy, Edit, X, Plus, List, Info } from 'lucide-react';
import clsx from 'clsx';

const MOCK_MATERIALS = [
  "Gövde", "Namlu", "Tetik Grubu", "El Kundağı", "Dipçik", 
  "Nişangah", "Pim Seti", "Yay Seti", "Şarjör", "Alev Gizleyen"
];

const KitList = () => {
  const { data, addKit, updateKit, updateOrder } = useData();
  const { user } = useAuth();
  
  const [editingKit, setEditingKit] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDistributed, setShowDistributed] = useState(false);
  const [formData, setFormData] = useState({});
  const [selectedMaterial, setSelectedMaterial] = useState('');

  // Orders waiting for kits
  const waitingOrders = data.orders.filter(o => o.status_code === 'KIT_BEKLIYOR');
  
  // Kit statistics
  const stats = {
    eksik: data.kits.filter(k => k.status === 'EKSIK').length,
    tam: data.kits.filter(k => k.status === 'TAM').length,
    hazirlaniyor: data.kits.filter(k => k.status === 'HAZIRLANIYOR').length,
    dagitildi: data.kits.filter(k => k.status === 'DAGITILDI').length
  };

  // Distributed kits
  const distributedKits = data.kits.filter(k => k.status === 'DAGITILDI');

  const createKit = (order) => {
      addKit({
          kit_number: `K-${order.order_number}`,
          order_id: order.order_id,
          created_by: user.user_id,
          missing_items: '',
          notes: '',
          lot_number: '',
          serial_number: ''
      });
  };

  const duplicateKit = (kit) => {
      const newKit = {
          ...kit,
          kit_number: `${kit.kit_number}-KP`,
          order_id: null,
          status: 'HAZIRLANIYOR',
          created_by: user.user_id,
          notes: 'Durum bilgisi atama bekleniyor',
          lot_number: kit.lot_number || '',
          serial_number: ''
      };
      addKit(newKit);
  };

  const openEditModal = (kit) => {
      setEditingKit(kit);
      setFormData({
          kit_number: kit.kit_number,
          order_id: kit.order_id || '',
          status: kit.status,
          missing_items: kit.missing_items || '',
          notes: kit.notes || '',
          lot_number: kit.lot_number || '',
          serial_number: kit.serial_number || ''
      });
      setShowModal(true);
  };

  const handleSave = () => {
      const updates = {
          ...formData,
          order_id: formData.order_id ? parseInt(formData.order_id) : null
      };
      
      // If status is TAM or DAGITILDI, update order's kit_complete
      if (formData.status === 'TAM' || formData.status === 'DAGITILDI') {
          if (formData.order_id) {
              updateOrder(parseInt(formData.order_id), { kit_complete: true });
          }
          // Add distributed info
          if (formData.status === 'DAGITILDI') {
              updates.distributed_by = user.user_id;
              updates.distributed_at = new Date().toISOString();
          }
      } else if (formData.order_id) {
          // If not TAM/DAGITILDI, set kit_complete to false
          updateOrder(parseInt(formData.order_id), { kit_complete: false });
      }
      
      updateKit(editingKit.kit_id, updates);
      setShowModal(false);
      setEditingKit(null);
  };

  const markAsComplete = (kit) => {
      updateKit(kit.kit_id, { status: 'TAM' });
      if (kit.order_id) {
          updateOrder(kit.order_id, { kit_complete: true });
      }
  };

  const addMaterial = () => {
      if (!selectedMaterial) return;
      const currentItems = formData.missing_items ? formData.missing_items.split(', ').filter(Boolean) : [];
      if (!currentItems.includes(selectedMaterial)) {
          const newItems = [...currentItems, selectedMaterial].join(', ');
          setFormData({ ...formData, missing_items: newItems });
      }
      setSelectedMaterial('');
  };

  const removeMaterial = (material) => {
      const currentItems = formData.missing_items.split(', ').filter(Boolean);
      const newItems = currentItems.filter(item => item !== material).join(', ');
      setFormData({ ...formData, missing_items: newItems });
  };

  // Get user name
  const getUserName = (userId) => {
      const u = data.users?.find(u => u.user_id === userId);
      return u?.full_name || '-';
  };

  // Get order info
  const getOrder = (orderId) => data.orders.find(o => o.order_id === orderId);

  return (
    <div className="p-6 relative">
       <div className="flex justify-between items-center mb-6">
         <h1 className="text-2xl font-bold text-white flex items-center gap-2">
           <Package className="h-6 w-6 text-yellow-400" />
           Malzeme Kitleri (Tedarik)
           <span className="text-sm font-normal text-slate-500 ml-2">Kit tamamlanmadan montaj başlamaz</span>
         </h1>
         <button
           onClick={() => setShowDistributed(!showDistributed)}
           className={clsx("px-4 py-2 rounded-lg flex items-center gap-2 transition", {
             'bg-teal-600 text-white': showDistributed,
             'bg-slate-700 text-slate-300 hover:bg-slate-600': !showDistributed
           })}
         >
           <List className="h-4 w-4" /> Dağıtılanlar
         </button>
       </div>

       {/* Summary Stats */}
       <div className="flex gap-3 mb-6 flex-wrap">
         <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
           <span className="text-slate-400 text-sm">Eksik Kit:</span>
           <span className={stats.eksik > 0 ? 'text-yellow-400 font-bold' : 'text-green-400 font-bold'}>{stats.eksik}</span>
         </div>
         <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
           <span className="text-slate-400 text-sm">Tam Kit:</span>
           <span className="text-green-400 font-bold">{stats.tam}</span>
         </div>
         <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
           <span className="text-slate-400 text-sm">Hazırlanıyor:</span>
           <span className="text-blue-400 font-bold">{stats.hazirlaniyor}</span>
         </div>
         <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
           <span className="text-slate-400 text-sm">Dağıtıldı:</span>
           <span className="text-slate-300 font-bold">{stats.dagitildi}</span>
         </div>
       </div>

       {/* Distributed Table View */}
       {showDistributed ? (
         <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden mb-6">
           <div className="overflow-x-auto">
             <table className="w-full text-sm">
               <thead className="bg-slate-900">
                 <tr>
                   <th className="text-left p-3 text-slate-400 font-medium">Kit No</th>
                   <th className="text-left p-3 text-slate-400 font-medium">İş Emri</th>
                   <th className="text-left p-3 text-slate-400 font-medium">Lot No</th>
                   <th className="text-left p-3 text-slate-400 font-medium">Seri No</th>
                   <th className="text-left p-3 text-slate-400 font-medium">Dağıtan</th>
                   <th className="text-left p-3 text-slate-400 font-medium">Tarih</th>
                 </tr>
               </thead>
               <tbody>
                 {distributedKits.map(kit => {
                   const order = getOrder(kit.order_id);
                   return (
                     <tr key={kit.kit_id} className="border-t border-slate-700">
                       <td className="p-3 font-bold text-white">{kit.kit_number}</td>
                       <td className="p-3 text-blue-400">{order?.order_number || '-'}</td>
                       <td className="p-3 text-slate-300">{kit.lot_number || '-'}</td>
                       <td className="p-3 text-slate-300">{kit.serial_number || '-'}</td>
                       <td className="p-3 text-slate-300">{getUserName(kit.distributed_by)}</td>
                       <td className="p-3 text-slate-500">
                         {kit.distributed_at ? new Date(kit.distributed_at).toLocaleDateString('tr-TR') : '-'}
                       </td>
                     </tr>
                   );
                 })}
                 {distributedKits.length === 0 && (
                   <tr>
                     <td colSpan="6" className="p-8 text-center text-slate-500">
                       Dağıtılmış kit bulunamadı.
                     </td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
         </div>
       ) : (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Waiting List */}
           <div className="bg-slate-800/50 p-6 rounded-lg border border-slate-700">
               <h2 className="text-xl font-bold mb-4 text-orange-400">Kit Bekleyen İş Emirleri</h2>
               <div className="space-y-4">
                   {waitingOrders.map(order => {
                       const kit = data.kits.find(k => k.order_id === order.order_id);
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
                           <div key={kit.kit_id} className="bg-slate-700 p-4 rounded-lg border-l-4 border-blue-500 relative group">
                               <div className="flex justify-between mb-2">
                                   <span className="font-mono text-white font-bold">{kit.kit_number}</span>
                                   <span className={clsx("text-xs px-2 py-0.5 rounded", {
                                       'bg-yellow-500/20 text-yellow-400': kit.status === 'HAZIRLANIYOR',
                                       'bg-green-500/20 text-green-400': kit.status === 'TAM',
                                       'bg-red-500/20 text-red-400': kit.status === 'EKSIK'
                                   })}>{kit.status}</span>
                               </div>
                               <p className="text-sm text-slate-300 mb-1">
                                   İş Emri: {order ? order.order_number : <span className="text-slate-500 italic">Atama Bekleniyor</span>}
                               </p>
                               {(kit.lot_number || kit.serial_number) && (
                                   <p className="text-xs text-slate-400 mb-1">
                                       {kit.lot_number && <span>Lot: {kit.lot_number}</span>}
                                       {kit.lot_number && kit.serial_number && <span> • </span>}
                                       {kit.serial_number && <span>Seri: {kit.serial_number}</span>}
                                   </p>
                               )}
                               {kit.missing_items && (
                                   <p className="text-xs text-red-400 mb-1">Eksik: {kit.missing_items}</p>
                               )}
                               {kit.notes && <p className="text-xs text-orange-400 mb-2">{kit.notes}</p>}
                               
                               <div className="flex gap-2 mt-3">
                                   <button onClick={() => openEditModal(kit)} className="bg-slate-600 hover:bg-slate-500 text-white p-1.5 rounded" title="Düzenle">
                                       <Edit className="h-4 w-4" />
                                   </button>
                                   <button onClick={() => duplicateKit(kit)} className="bg-slate-600 hover:bg-slate-500 text-white p-1.5 rounded" title="Kopyala">
                                       <Copy className="h-4 w-4" />
                                   </button>
                                   <div className="flex-1"></div>
                                   <button onClick={() => markAsComplete(kit)} className="bg-green-600/20 hover:bg-green-600/30 text-green-400 px-2 rounded text-xs">Tamamla</button>
                               </div>
                           </div>
                       );
                   })}
                   {data.kits.filter(k => k.status !== 'DAGITILDI').length === 0 && (
                       <div className="text-slate-500 italic">Aktif kit yok.</div>
                   )}
               </div>
           </div>
         </div>
       )}

       {/* Rules Panel */}
       <div className="mt-6 bg-slate-800 rounded-lg border border-slate-700 p-4">
         <h3 className="font-bold text-white flex items-center gap-2 mb-3">
           <Info className="h-5 w-5 text-blue-400" /> Kural #1: Kit Yoksa İş Yok
         </h3>
         <div className="text-sm text-slate-400 space-y-1">
           <p>• Kitleme tamamlanmadan montaja başlanmaz.</p>
           <p>• Eksik malzeme varsa lider "eksik listesi" açar; operatör eksik parça aramaz.</p>
           <p>• Kit durumu <span className="text-green-400 font-bold">TAM</span> olmadan iş emri <span className="text-blue-400 font-bold">MONTAJDA</span> durumuna geçemez.</p>
         </div>
       </div>

       {/* Edit Modal */}
       {showModal && (
           <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
               <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
                   <div className="flex justify-between items-center p-4 border-b border-slate-700 sticky top-0 bg-slate-800">
                       <h3 className="text-xl font-bold text-white">Kit Güncelle: {editingKit.kit_number}</h3>
                       <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-slate-400" /></button>
                   </div>
                   <div className="p-6 space-y-4">
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-sm text-slate-400 mb-1">Kit Numarası</label>
                             <input 
                                 value={formData.kit_number}
                                 onChange={e => setFormData({...formData, kit_number: e.target.value})}
                                 className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                             />
                         </div>
                         <div>
                             <label className="block text-sm text-slate-400 mb-1">Durum</label>
                             <select 
                                 value={formData.status}
                                 onChange={e => setFormData({...formData, status: e.target.value})}
                                 className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                             >
                                 <option value="HAZIRLANIYOR">Hazırlanıyor</option>
                                 <option value="EKSIK">Eksik</option>
                                 <option value="TAM">Tam</option>
                                 <option value="DAGITILDI">Dağıtıldı</option>
                             </select>
                         </div>
                       </div>

                       <div>
                           <label className="block text-sm text-slate-400 mb-1">İş Emri</label>
                           <select 
                               value={formData.order_id}
                               onChange={e => setFormData({...formData, order_id: e.target.value})}
                               className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                           >
                               <option value="">İş Emri Seçiniz</option>
                               {data.orders.filter(o => o.status_code !== 'TAMAMLANDI').map(o => (
                                   <option key={o.order_id} value={o.order_id}>{o.order_number} - {o.product_code}</option>
                               ))}
                           </select>
                       </div>

                       {/* Lot and Serial Number */}
                       <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-sm text-slate-400 mb-1">Lot Numarası</label>
                             <input 
                                 value={formData.lot_number}
                                 onChange={e => setFormData({...formData, lot_number: e.target.value})}
                                 className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                 placeholder="Örn: LOT-2025-001"
                             />
                         </div>
                         <div>
                             <label className="block text-sm text-slate-400 mb-1">Seri Numarası</label>
                             <input 
                                 value={formData.serial_number}
                                 onChange={e => setFormData({...formData, serial_number: e.target.value})}
                                 className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                 placeholder="Örn: SN-00001"
                             />
                         </div>
                       </div>

                       {/* Material Selector */}
                       <div>
                           <label className="block text-sm text-slate-400 mb-1">Eksik Malzemeler</label>
                           <div className="flex gap-2 mb-2">
                               <select 
                                   value={selectedMaterial}
                                   onChange={e => setSelectedMaterial(e.target.value)}
                                   className="flex-1 bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                               >
                                   <option value="">Malzeme Seç...</option>
                                   {MOCK_MATERIALS.map(m => <option key={m} value={m}>{m}</option>)}
                               </select>
                               <button onClick={addMaterial} className="bg-blue-600 hover:bg-blue-500 text-white px-3 rounded">
                                   <Plus className="h-4 w-4" />
                               </button>
                           </div>
                           <div className="flex flex-wrap gap-2 p-2 bg-slate-900 rounded min-h-[50px]">
                               {formData.missing_items && formData.missing_items.split(', ').filter(Boolean).map((item, idx) => (
                                   <span key={idx} className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs flex items-center gap-1">
                                       {item}
                                       <button onClick={() => removeMaterial(item)} className="hover:text-white"><X className="h-3 w-3" /></button>
                                   </span>
                               ))}
                               {!formData.missing_items && <span className="text-slate-600 text-sm">Eksik malzeme yok.</span>}
                           </div>
                       </div>

                       <div>
                           <label className="block text-sm text-slate-400 mb-1">Notlar</label>
                           <textarea 
                               value={formData.notes}
                               onChange={e => setFormData({...formData, notes: e.target.value})}
                               className="w-full bg-slate-900 border border-slate-600 rounded p-2 h-20"
                               placeholder="Ek bilgiler..."
                           />
                       </div>
                   </div>
                   <div className="p-4 border-t border-slate-700 flex justify-end gap-2 sticky bottom-0 bg-slate-800">
                       <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded text-slate-300 hover:bg-slate-700">İptal</button>
                       <button onClick={handleSave} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded">Kaydet</button>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};

export default KitList;
