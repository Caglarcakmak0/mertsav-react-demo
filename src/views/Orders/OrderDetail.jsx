import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { ArrowLeft, Save, AlertTriangle, CheckCircle, Clock, AlertOctagon, Package } from 'lucide-react';
import clsx from 'clsx';

const STATUS_LIST = [
  { code: 'KIT_BEKLIYOR', name: 'Kit Bekliyor' },
  { code: 'KIT_DAGITILDI', name: 'Kit Dağıtıldı' },
  { code: 'MONTAJDA', name: 'Montajda' },
  { code: 'ARA_KONTROL', name: 'Ara Kontrol' },
  { code: 'FINAL_BEKLIYOR', name: 'Final Bekliyor' },
  { code: 'FINAL_MONTAJ', name: 'Final Montaj' },
  { code: 'FONKSIYON_TEST', name: 'Fonksiyon Test' },
  { code: 'TAMAMLANDI', name: 'Tamamlandı' },
  { code: 'HOLD', name: 'HOLD' },
  { code: 'REWORK', name: 'Rework' }
];

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateOrder, updateOrderStatus } = useData();
  const { user } = useAuth();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [showMissingParts, setShowMissingParts] = useState(false);
  const [missingPartsDetail, setMissingPartsDetail] = useState('');

  useEffect(() => {
    if (id === 'new') {
        const newOrder = {
            order_number: `WO-${Date.now().toString().slice(-6)}`,
            product_code: 'MAR556',
            quantity: 1,
            priority: 3,
            status_code: 'KIT_BEKLIYOR',
            notes: '',
            cell_id: 1,
            created_by: user.user_id,
            kit_complete: false,
            first_part_approved: false,
            interim_check_done: false,
            final_check_done: false,
            lot_number: '',
            serial_number: ''
        };
        setOrder(newOrder);
        setNewStatus('KIT_BEKLIYOR');
    } else {
        const found = data.orders.find(o => o.order_id.toString() === id);
        setOrder(found);
        if (found) setNewStatus(found.status_code);
    }
    setLoading(false);
  }, [id, data.orders]);

  if (loading) return <div className="p-6 text-center">Yükleniyor...</div>;
  if (!order) return <div className="p-6 text-center text-red-400">İş emri bulunamadı</div>;

  // Get cell info
  const cell = data.cells.find(c => c.cell_id === order.cell_id);

  // Get order history
  const history = (data.order_history || [])
    .filter(h => h.order_id === order.order_id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  // Get NCR records for this order
  const ncrRecords = data.ncr.filter(n => n.order_id === order.order_id);

  // Get user name
  const getUserName = (userId) => {
    const u = data.users?.find(u => u.user_id === userId);
    return u ? u.full_name : 'Bilinmiyor';
  };

  // Status name helper
  const getStatusName = (code) => {
    const status = STATUS_LIST.find(s => s.code === code);
    return status ? status.name : code;
  };

  // Handle save
  const handleSave = () => {
    if (id === 'new') {
        // For new orders, we would use addOrder
        alert("Yeni kayıt oluşturma özelliği eklenecek");
    } else {
        updateOrder(order.order_id, order);
        navigate('/orders');
    }
  };

  // Handle status change
  const handleStatusChange = () => {
    if (newStatus && newStatus !== order.status_code) {
      updateOrderStatus(order.order_id, newStatus, user.user_id, statusNote);
      setStatusNote('');
      // Refresh order
      const updated = data.orders.find(o => o.order_id === order.order_id);
      if (updated) setOrder(updated);
    }
  };

  // Handle checklist update
  const handleChecklistChange = (field, value) => {
    const updated = { ...order, [field]: value };
    setOrder(updated);
    updateOrder(order.order_id, { [field]: value });
  };

  // Handle missing parts HOLD
  const handleMissingPartsHold = () => {
    if (!missingPartsDetail.trim()) {
      alert('Lütfen eksik parçaları belirtin.');
      return;
    }
    if (!window.confirm('İş emri HOLD durumuna alınacak. Devam edilsin mi?')) {
      return;
    }
    
    const holdNote = `Eksik Parça: ${missingPartsDetail}`;
    // Update status to HOLD with missing parts note
    updateOrderStatus(order.order_id, 'HOLD', user.user_id, holdNote);
    
    // Also update the order notes
    const updatedNotes = (order.notes || '') + '\n[Eksik Parça] ' + missingPartsDetail;
    updateOrder(order.order_id, { notes: updatedNotes.trim() });
    
    // Reset form
    setShowMissingParts(false);
    setMissingPartsDetail('');
    
    // Refresh order
    const updated = data.orders.find(o => o.order_id === order.order_id);
    if (updated) {
      setOrder({ ...updated, status_code: 'HOLD', notes: updatedNotes.trim() });
      setNewStatus('HOLD');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button onClick={() => navigate('/orders')} className="flex items-center text-slate-400 hover:text-white mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" /> Listeye Dön
      </button>

      {/* Header */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              {id === 'new' ? 'Yeni İş Emri' : order.order_number}
              {id !== 'new' && (
                <span className={clsx("text-sm font-normal px-3 py-1 rounded-full border", {
                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30': order.status_code === 'KIT_BEKLIYOR',
                  'bg-blue-500/20 text-blue-400 border-blue-500/30': ['MONTAJDA', 'FINAL_MONTAJ'].includes(order.status_code),
                  'bg-green-500/20 text-green-400 border-green-500/30': order.status_code === 'TAMAMLANDI',
                  'bg-red-500/20 text-red-400 border-red-500/30': order.status_code === 'HOLD',
                  'bg-orange-500/20 text-orange-400 border-orange-500/30': order.status_code === 'REWORK',
                  'bg-slate-500/20 text-slate-400 border-slate-500/30': !['KIT_BEKLIYOR', 'MONTAJDA', 'FINAL_MONTAJ', 'TAMAMLANDI', 'HOLD', 'REWORK'].includes(order.status_code)
                })}>
                  {getStatusName(order.status_code)}
                </span>
              )}
            </h1>
            <p className="text-slate-400 mt-1">Ürün: {order.product_code}</p>
          </div>
          {id !== 'new' && order.status_code !== 'HOLD' && (
            <Link 
              to={`/ncr?order_id=${order.order_id}`}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
            >
              <AlertOctagon className="h-4 w-4" /> HOLD/NCR
            </Link>
          )}
        </div>

        {/* Order Info Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Adet</div>
            <input 
              type="number" 
              value={order.quantity}
              onChange={e => setOrder({...order, quantity: parseInt(e.target.value)})}
              className="w-full bg-transparent text-xl font-bold text-white outline-none"
            />
          </div>
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">İş İstasyonu</div>
            <select 
              value={order.cell_id}
              onChange={e => setOrder({...order, cell_id: parseInt(e.target.value)})}
              className="w-full bg-transparent text-white outline-none"
            >
              {data.cells.map(c => <option key={c.cell_id} value={c.cell_id}>{c.cell_code} - {c.cell_name}</option>)}
            </select>
          </div>
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Operasyon</div>
            <div className="text-white">{cell?.operation_name || '-'}</div>
          </div>
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Öncelik</div>
            <select 
              value={order.priority}
              onChange={e => setOrder({...order, priority: parseInt(e.target.value)})}
              className={clsx("w-full bg-transparent outline-none font-bold", {
                'text-red-400': order.priority === 1,
                'text-white': order.priority !== 1
              })}
            >
              <option value="1">1 - ACİL</option>
              <option value="2">2 - Yüksek</option>
              <option value="3">3 - Normal</option>
              <option value="4">4 - Düşük</option>
            </select>
          </div>
        </div>

        {/* Lot and Serial Number */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Lot Numarası</div>
            <input 
              type="text" 
              value={order.lot_number || ''}
              onChange={e => setOrder({...order, lot_number: e.target.value})}
              className="w-full bg-transparent text-white outline-none"
              placeholder="Örn: LOT-2025-001"
            />
          </div>
          <div className="bg-slate-900 p-3 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">Seri Numarası</div>
            <input 
              type="text" 
              value={order.serial_number || ''}
              onChange={e => setOrder({...order, serial_number: e.target.value})}
              className="w-full bg-transparent text-white outline-none"
              placeholder="Örn: SN-00001"
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-slate-400 mb-1">Notlar</label>
          <textarea 
            value={order.notes || ''}
            onChange={e => setOrder({...order, notes: e.target.value})}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white h-20"
          />
        </div>

        <div className="flex justify-end">
          <button 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg flex items-center gap-2"
          >
            <Save className="h-4 w-4" /> Kaydet
          </button>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Status Update */}
          {id !== 'new' && (
            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-400" /> Durum Güncelle
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Yeni Durum</label>
                  <select 
                    value={newStatus}
                    onChange={e => setNewStatus(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white"
                  >
                    {STATUS_LIST.map(s => (
                      <option key={s.code} value={s.code}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">Not</label>
                  <textarea 
                    value={statusNote}
                    onChange={e => setStatusNote(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white h-16"
                    placeholder="Durum değişikliği açıklaması..."
                  />
                </div>
                <button 
                  onClick={handleStatusChange}
                  disabled={newStatus === order.status_code}
                  className="w-full bg-green-600 hover:bg-green-500 disabled:bg-slate-700 disabled:text-slate-500 text-white py-2 rounded-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" /> Güncelle
                </button>
              </div>
            </div>
          )}

          {/* NCR Records */}
          {ncrRecords.length > 0 && (
            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400" /> HOLD / NCR Kayıtları
              </h3>
              <div className="space-y-2">
                {ncrRecords.map(ncr => (
                  <Link 
                    key={ncr.ncr_id}
                    to={`/ncr/${ncr.ncr_id}`}
                    className="block bg-slate-900 p-3 rounded-lg hover:bg-slate-700 transition"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-red-400">{ncr.ncr_number}</span>
                      <span className={clsx("text-xs px-2 py-0.5 rounded", {
                        'bg-red-500/20 text-red-400': ncr.status === 'ACIK',
                        'bg-green-500/20 text-green-400': ncr.status === 'KAPALI',
                        'bg-yellow-500/20 text-yellow-400': ncr.status === 'REWORK'
                      })}>
                        {ncr.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {ncr.reason_code} • {new Date(ncr.created_at).toLocaleDateString('tr-TR')}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Checklist */}
          {id !== 'new' && (
            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
              <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-400" /> Kontrol Listesi
              </h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-slate-700">
                  <input 
                    type="checkbox" 
                    checked={order.kit_complete || false}
                    onChange={e => handleChecklistChange('kit_complete', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">Kit teslim alındı (tam)</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-slate-700">
                  <input 
                    type="checkbox" 
                    checked={order.first_part_approved || false}
                    onChange={e => handleChecklistChange('first_part_approved', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">İlk parça lider/kalite OK</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-slate-700">
                  <input 
                    type="checkbox" 
                    checked={order.interim_check_done || false}
                    onChange={e => handleChecklistChange('interim_check_done', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">Ara kontrol yapıldı</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-slate-700">
                  <input 
                    type="checkbox" 
                    checked={order.final_check_done || false}
                    onChange={e => handleChecklistChange('final_check_done', e.target.checked)}
                    className="w-5 h-5 rounded"
                  />
                  <span className="text-white">Final kontrol OK</span>
                </label>
              </div>
            </div>
          )}

          {/* Missing Parts Alert */}
          {id !== 'new' && order.status_code !== 'HOLD' && (
            <div className="bg-yellow-900/20 rounded-xl p-5 border-2 border-dashed border-yellow-500/50">
              <h3 className="font-bold text-yellow-400 mb-4 flex items-center gap-2">
                <Package className="h-5 w-5" /> Eksik Parça Bildirimi
              </h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-yellow-900/30">
                  <input 
                    type="checkbox" 
                    checked={showMissingParts}
                    onChange={e => {
                      setShowMissingParts(e.target.checked);
                      if (!e.target.checked) setMissingPartsDetail('');
                    }}
                    className="w-5 h-5 rounded accent-red-500"
                  />
                  <span className="text-red-400 font-bold">Eksik parça var</span>
                </label>
                
                {showMissingParts && (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-sm text-slate-400 mb-1">Eksik Parçalar (Part No / Açıklama)</label>
                      <textarea 
                        value={missingPartsDetail}
                        onChange={e => setMissingPartsDetail(e.target.value)}
                        className="w-full bg-slate-900 border border-yellow-500/50 rounded p-2 text-white h-20"
                        placeholder="Örn: M5x20 vida (10 adet), Güç kablosu, Kapak..."
                        autoFocus
                      />
                    </div>
                    <button 
                      onClick={handleMissingPartsHold}
                      className="w-full bg-red-600 hover:bg-red-500 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
                    >
                      <AlertOctagon className="h-4 w-4" /> HOLD'A AL
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Table */}
      {history.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 mt-6">
          <h3 className="font-bold text-white mb-4">Durum Tarihçesi</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left p-2 text-slate-400 font-medium">Tarih</th>
                  <th className="text-left p-2 text-slate-400 font-medium">Eski Durum</th>
                  <th className="text-left p-2 text-slate-400 font-medium">Yeni Durum</th>
                  <th className="text-left p-2 text-slate-400 font-medium">Değiştiren</th>
                  <th className="text-left p-2 text-slate-400 font-medium">Not</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.history_id} className="border-b border-slate-700/50">
                    <td className="p-2 text-slate-500">
                      {new Date(h.created_at).toLocaleDateString('tr-TR')} {new Date(h.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-2 text-slate-300">{getStatusName(h.old_status)}</td>
                    <td className="p-2 text-white font-medium">{getStatusName(h.new_status)}</td>
                    <td className="p-2 text-slate-300">{getUserName(h.changed_by)}</td>
                    <td className="p-2 text-slate-500">{h.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
