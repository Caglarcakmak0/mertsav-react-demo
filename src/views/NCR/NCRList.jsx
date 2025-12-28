import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const NCRList = () => {
    const { data, addNCR, updateNCR, updateOrderStatus } = useData();
    const { user } = useAuth();
    
    // Form State
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ order_id: '', reason_code: 'OLCU_DISI', reason_detail: '' });
  
    // Available Orders for NCR (not already HOLD or Completed)
    const availableOrders = data.orders.filter(o => o.status_code !== 'HOLD' && o.status_code !== 'TAMAMLANDI');
  
    const handleSubmit = (e) => {
         e.preventDefault();
         const order = data.orders.find(o => o.order_id == formData.order_id);
         if (!order) return;
  
         addNCR({
             ncr_number: `NCR-${Date.now().toString().slice(-6)}`,
             order_id: parseInt(formData.order_id),
             cell_id: order.cell_id, // Capture current cell
             reason_code: formData.reason_code,
             reason_detail: formData.reason_detail,
             created_by: user.user_id
         });
         setShowForm(false);
         setFormData({ order_id: '', reason_code: 'OLCU_DISI', reason_detail: '' });
    };
  
    const resolveNCR = (ncr, action) => { // action: 'REWORK' or 'SCRAP' or 'RELEASE'
        let newStatus = 'KAPALI';
        let orderStatus = 'MONTAJDA'; // Default back to WIP
  
        if (action === 'SCRAP') {
             orderStatus = 'TAMAMLANDI'; // Effectively killed
             // In real app, might move to HURDA status
        } else if (action === 'REWORK') {
             orderStatus = 'REWORK';
             newStatus = 'REWORK';
        }
  
        updateNCR(ncr.ncr_id, { 
            status: newStatus, 
            action_taken: action,
            resolved_by: user.user_id 
        });
        
        // Release Order from HOLD
        updateOrderStatus(ncr.order_id, orderStatus, user.user_id);
    };
  
    return (
      <div className="p-6">
         <div className="flex justify-between items-center mb-6">
             <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                 <AlertTriangle className="h-6 w-6 text-red-500" />
                 Uygunsuzluk Yönetimi (NCR)
             </h1>
             <button 
                onClick={() => setShowForm(!showForm)}
                className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg"
             >
                 {showForm ? 'İptal' : '+ Yeni Uygunsuzluk / HOLD'}
             </button>
         </div>
  
         {showForm && (
             <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 mb-8 max-w-2xl">
                 <h3 className="text-lg font-bold mb-4">Yeni NCR Kaydı</h3>
                 <form onSubmit={handleSubmit} className="space-y-4">
                     <div>
                         <label className="block text-sm text-slate-400 mb-1">İş Emri</label>
                         <select 
                             className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                             value={formData.order_id}
                             onChange={e => setFormData({...formData, order_id: e.target.value})}
                             required
                         >
                             <option value="">Seçiniz</option>
                             {availableOrders.map(o => (
                                 <option key={o.order_id} value={o.order_id}>{o.order_number} - {o.product_code}</option>
                             ))}
                         </select>
                     </div>
                     <div>
                         <label className="block text-sm text-slate-400 mb-1">Hata Nedeni</label>
                         <select 
                             className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                             value={formData.reason_code}
                             onChange={e => setFormData({...formData, reason_code: e.target.value})}
                         >
                             <option value="OLCU_DISI">Ölçü Dışı</option>
                             <option value="YUZEY_HATASI">Yüzey Hatası</option>
                             <option value="EKSIK_PARCA">Eksik Parça</option>
                             <option value="DIGER">Diğer</option>
                         </select>
                     </div>
                     <div>
                         <label className="block text-sm text-slate-400 mb-1">Açıklama</label>
                         <textarea 
                             className="w-full bg-slate-900 border border-slate-600 rounded p-2 h-24"
                             value={formData.reason_detail}
                             onChange={e => setFormData({...formData, reason_detail: e.target.value})}
                             required
                         />
                     </div>
                     <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded">Kaydet ve HOLD'a Al</button>
                 </form>
             </div>
         )}
  
         <div className="grid gap-4">
             {data.ncr.map(ncr => {
                 const order = data.orders.find(o => o.order_id === ncr.order_id);
                 return (
                     <div key={ncr.ncr_id} className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex justify-between items-start">
                         <div>
                             <div className="flex items-center gap-3 mb-2">
                                 <span className="font-bold text-red-400">{ncr.ncr_number}</span>
                                 <span className="bg-slate-700 px-2 py-0.5 rounded text-xs text-slate-300">{ncr.status}</span>
                                 <span className="text-sm text-slate-500">{new Date(ncr.created_at).toLocaleDateString()}</span>
                             </div>
                             <h4 className="font-bold text-white text-lg mb-1">{order?.order_number} - {order?.product_code}</h4>
                             <p className="text-slate-400"><span className="text-red-400 font-medium">{ncr.reason_code}:</span> {ncr.reason_detail}</p>
                             {ncr.action_taken && <p className="text-green-400 text-sm mt-2">Çözüm: {ncr.action_taken}</p>}
                         </div>
                         
                         <div className="flex flex-col gap-2">
                             {ncr.status === 'ACIK' && (
                                 <>
                                     <button onClick={() => resolveNCR(ncr, 'RELEASE')} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                                         <CheckCircle className="h-4 w-4" /> Onayla (Devam)
                                     </button>
                                     <button onClick={() => resolveNCR(ncr, 'REWORK')} className="bg-yellow-600 hover:bg-yellow-500 text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                                         <AlertTriangle className="h-4 w-4" /> Rework
                                     </button>
                                     <button onClick={() => resolveNCR(ncr, 'SCRAP')} className="bg-red-800 hover:bg-red-700 text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                                         <XCircle className="h-4 w-4" /> Hurda
                                     </button>
                                 </>
                             )}
                         </div>
                     </div>
                 );
             })}
             {data.ncr.length === 0 && <div className="text-center text-slate-500 py-8">Kayıtlı uygunsuzluk yok.</div>}
         </div>
      </div>
    );
};

export default NCRList;
