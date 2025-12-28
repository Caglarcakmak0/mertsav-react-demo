import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { ArrowLeft, AlertTriangle, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';
import clsx from 'clsx';

const NCR_STATUSES = [
  { code: 'ACIK', name: 'Açık' },
  { code: 'REWORK', name: 'Rework (Tamir)' },
  { code: 'HURDA', name: 'Hurda' },
  { code: 'KAPALI', name: 'Kapalı (Çözüldü)' }
];

const NCRDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, updateNCR, updateOrderStatus } = useData();
  const { user } = useAuth();

  const [ncr, setNcr] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  useEffect(() => {
    const found = data.ncr.find(n => n.ncr_id.toString() === id);
    if (found) {
      setNcr(found);
      setNewStatus(found.status);
      setActionTaken(found.action_taken || '');
      setResolutionNotes(found.resolution_notes || '');
    }
  }, [id, data.ncr]);

  if (!ncr) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-400">NCR kaydı bulunamadı</p>
        <button onClick={() => navigate('/ncr')} className="mt-4 text-blue-400 hover:underline">
          Listeye Dön
        </button>
      </div>
    );
  }

  // Get related order
  const order = data.orders.find(o => o.order_id === ncr.order_id);
  
  // Get cell info
  const cell = data.cells.find(c => c.cell_id === ncr.cell_id);

  // Get user names
  const getUserName = (userId) => {
    const u = data.users?.find(u => u.user_id === userId);
    return u ? u.full_name : 'Bilinmiyor';
  };

  // Handle status update
  const handleUpdate = () => {
    const updates = {
      status: newStatus,
      action_taken: actionTaken,
      resolution_notes: resolutionNotes
    };

    if (newStatus === 'KAPALI') {
      updates.resolved_by = user.user_id;
      updates.resolved_at = new Date().toISOString();
    }

    updateNCR(ncr.ncr_id, updates);

    // Update order status based on NCR resolution
    if (newStatus === 'KAPALI') {
      updateOrderStatus(ncr.order_id, 'MONTAJDA', user.user_id, 'NCR kapatıldı');
    } else if (newStatus === 'REWORK') {
      updateOrderStatus(ncr.order_id, 'REWORK', user.user_id, 'Rework başlatıldı');
    } else if (newStatus === 'HURDA') {
      updateOrderStatus(ncr.order_id, 'TAMAMLANDI', user.user_id, 'Hurda olarak kapatıldı');
    }

    navigate('/ncr');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate('/ncr')} className="flex items-center text-slate-400 hover:text-white mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" /> Geri
      </button>

      {/* Header */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              {ncr.ncr_number}
              <span className={clsx("text-sm font-normal px-3 py-1 rounded-full border", {
                'bg-red-500/20 text-red-400 border-red-500/30': ncr.status === 'ACIK',
                'bg-yellow-500/20 text-yellow-400 border-yellow-500/30': ncr.status === 'REWORK',
                'bg-green-500/20 text-green-400 border-green-500/30': ncr.status === 'KAPALI',
                'bg-slate-500/20 text-slate-400 border-slate-500/30': ncr.status === 'HURDA'
              })}>
                {ncr.status}
              </span>
            </h1>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900 p-4 rounded-lg">
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="text-slate-500 py-2 w-32">NCR No</td>
                  <td className="text-white font-bold py-2">{ncr.ncr_number}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-2">İş Emri</td>
                  <td className="py-2">
                    <Link to={`/orders/${ncr.order_id}`} className="text-blue-400 hover:underline font-bold">
                      {order?.order_number || '-'}
                    </Link>
                  </td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-2">İş İstasyonu</td>
                  <td className="text-white py-2">{cell?.cell_code} - {cell?.cell_name}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-2">Sebep Kodu</td>
                  <td className="text-white font-bold py-2">{ncr.reason_code}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-2">Detay</td>
                  <td className="text-white py-2">{ncr.reason_detail || '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-slate-900 p-4 rounded-lg">
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="text-slate-500 py-2 w-32">Açan</td>
                  <td className="text-white py-2">{getUserName(ncr.created_by)}</td>
                </tr>
                <tr>
                  <td className="text-slate-500 py-2">Açılma Tarihi</td>
                  <td className="text-white py-2">
                    {new Date(ncr.created_at).toLocaleDateString('tr-TR')} {new Date(ncr.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
                {ncr.resolved_by && (
                  <>
                    <tr>
                      <td className="text-slate-500 py-2">Kapatan</td>
                      <td className="text-white py-2">{getUserName(ncr.resolved_by)}</td>
                    </tr>
                    <tr>
                      <td className="text-slate-500 py-2">Kapanma Tarihi</td>
                      <td className="text-white py-2">
                        {ncr.resolved_at ? `${new Date(ncr.resolved_at).toLocaleDateString('tr-TR')} ${new Date(ncr.resolved_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` : '-'}
                      </td>
                    </tr>
                  </>
                )}
                {ncr.action_taken && (
                  <tr>
                    <td className="text-slate-500 py-2">Yapılan İşlem</td>
                    <td className="text-white py-2">{ncr.action_taken}</td>
                  </tr>
                )}
                {ncr.resolution_notes && (
                  <tr>
                    <td className="text-slate-500 py-2">Çözüm Notu</td>
                    <td className="text-white py-2">{ncr.resolution_notes}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Status Update Form */}
      {ncr.status !== 'KAPALI' && (
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-blue-400" /> Durum Güncelle
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Yeni Durum</label>
              <select 
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white"
              >
                {NCR_STATUSES.map(s => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm text-slate-400 mb-1">Yapılan İşlem</label>
            <textarea 
              value={actionTaken}
              onChange={e => setActionTaken(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white h-20"
              placeholder="Örn: Yeniden işleme, tamir, değiştirme..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm text-slate-400 mb-1">Çözüm Notu</label>
            <textarea 
              value={resolutionNotes}
              onChange={e => setResolutionNotes(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-white h-20"
              placeholder="Ek açıklamalar..."
            />
          </div>

          <button 
            onClick={handleUpdate}
            className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg flex items-center gap-2"
          >
            <CheckCircle className="h-4 w-4" /> Güncelle
          </button>
        </div>
      )}
    </div>
  );
};

export default NCRDetail;
