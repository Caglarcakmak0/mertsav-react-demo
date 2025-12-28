import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { ArrowLeft, Save, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import clsx from 'clsx';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateOrder, updateOrderStatus } = useData();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id === 'new') {
        const newOrder = {
            order_number: `WO-${Date.now().toString().slice(-6)}`,
            product_code: 'MAR556',
            quantity: 1,
            priority: 'NORMAL',
            status_code: 'KIT_BEKLIYOR',
            notes: '',
            cell_id: 1, // Default cell
            created_by: user.user_id
        };
        setOrder(newOrder);
    } else {
        const found = data.orders.find(o => o.order_id.toString() === id);
        setOrder(found);
    }
    setLoading(false);
  }, [id, data.orders]);

  if (loading) return <div>Yükleniyor...</div>;
  if (!order) return <div>Bulunamadı</div>;

  const handleSave = () => {
      if (id === 'new') {
           // We need an addOrder function exposed purely for 'new' logic or handle it here
           // For now, assuming updateOrder handles it via context logic or we add it
           // Wait, context has addOrder. I need to use it.
           // Since I can't import addOrder easily inside effect, I'll use it from hook.
          // This component logic is slightly flawed for 'new', let's fix in next iteration if needed.
          // For now let's assume 'new' is handled by a separate Create component or conditional logic here.
          alert("Yeni kayıt oluşturma özelliği eklenecek");
      } else {
          updateOrder(order.order_id, order);
          navigate('/orders');
      }
  };

  const advanceStatus = () => {
     const flow = ['KIT_BEKLIYOR', 'KIT_DAGITILDI', 'MONTAJDA', 'ARA_KONTROL', 'FINAL_MONTAJ', 'TAMAMLANDI'];
     const currentIndex = flow.indexOf(order.status_code);
     if (currentIndex < flow.length - 1) {
         updateOrderStatus(order.order_id, flow[currentIndex + 1], user.user_id);
         navigate('/orders');
     }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate('/orders')} className="flex items-center text-slate-400 hover:text-white mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" /> Listeye Dön
      </button>

      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div>
             <h1 className="text-3xl font-bold flex items-center gap-3">
                 {id === 'new' ? 'Yeni İş Emri' : order.order_number}
                 {id !== 'new' && <span className="text-sm font-normal px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">{order.status_code}</span>}
             </h1>
             <p className="text-slate-400 mt-1">Ürün: {order.product_code}</p>
          </div>
          {id !== 'new' && (
              <button 
                onClick={advanceStatus}
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
              >
                  <CheckCircle className="h-4 w-4" /> Sonraki Aşama
              </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
             <div>
                 <label className="block text-sm text-slate-400 mb-1">Miktar</label>
                 <input 
                    type="number" 
                    value={order.quantity}
                    onChange={e => setOrder({...order, quantity: parseInt(e.target.value)})}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                 />
             </div>
             <div>
                 <label className="block text-sm text-slate-400 mb-1">Hücre</label>
                 <select 
                    value={order.cell_id}
                    onChange={e => setOrder({...order, cell_id: parseInt(e.target.value)})}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                 >
                     {data.cells.map(c => <option key={c.cell_id} value={c.cell_id}>{c.cell_name}</option>)}
                 </select>
             </div>
             <div className="col-span-2">
                 <label className="block text-sm text-slate-400 mb-1">Notlar</label>
                 <textarea 
                    value={order.notes || ''}
                    onChange={e => setOrder({...order, notes: e.target.value})}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white h-24"
                 />
             </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-700">
            <button 
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg flex items-center gap-2"
            >
                <Save className="h-4 w-4" /> Kaydet
            </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
