import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { ChevronLeft, ChevronRight, Wrench, WrenchIcon, MoreVertical } from 'lucide-react';

const OperatorPanel = () => {
  const { data } = useData();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('gun'); // gun, hafta, ay
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get orders assigned to this operator (for now, show all orders assigned to operator's cell or with operator's user_id)
  const operatorOrders = data.orders.filter(order => {
    // Show orders that are in active status (not completed)
    return order.status_code !== 'TAMAMLANDI' && order.status_code !== 'IPTAL';
  });

  // Get cell name helper
  const getCellName = (cellId) => {
    const cell = data.cells.find(c => c.cell_id === cellId);
    return cell ? `${cell.operation_name}` : '-';
  };

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // Navigate date
  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'gun') {
      newDate.setDate(newDate.getDate() + direction);
    } else if (viewMode === 'hafta') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  // Get user initials for avatar
  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'OP';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header Navigation */}
      <div className="bg-gray-800 text-white text-xs">
        <div className="flex items-center gap-2 px-4 py-2">
          <span className="text-red-500">★</span>
          <span className="px-2 py-1 bg-gray-700 rounded">proje yönetimi</span>
          <span className="px-2 py-1 bg-gray-700 rounded">satınalma</span>
          <span className="px-2 py-1 bg-gray-700 rounded">satış siparişleri</span>
          <span className="px-2 py-1 bg-gray-700 rounded">sevk-lojistik</span>
          <span className="px-2 py-1 bg-teal-600 rounded">üretim planlama</span>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white border-b text-xs text-gray-600 px-4 py-2">
        Üretim • Operatör - İstasyon • Sonuçlar • Lot Bazında Üretim Emirleri • Kalite İşlemleri • Üretim Stokları • Seri No lar
      </div>

      {/* Sub Navigation */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-6">
        <span className="text-teal-600 font-bold text-lg">U4</span>
        <a href="#" className="flex items-center gap-1 text-gray-700 text-sm hover:text-teal-600">
          <span>⚙️</span> Lot Bazında Emirler
        </a>
        <a href="#" className="flex items-center gap-1 text-gray-700 text-sm hover:text-teal-600">
          <span>📊</span> Kalite Kontrol
        </a>
        <a href="#" className="flex items-center gap-1 text-gray-700 text-sm hover:text-teal-600">
          <span>📦</span> Stoklar
        </a>
        <a href="#" className="flex items-center gap-1 text-gray-700 text-sm hover:text-teal-600">
          <span>🔧</span> Arızalar
        </a>
        <div className="ml-auto">
          <span className="text-orange-500 text-xl">🏠</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* User Profile Section */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-amber-400 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            W<sup className="text-xs">3</sup>
          </div>
          <div>
            <h2 className="text-xl font-bold text-teal-600">{user?.full_name || 'Operatör'}</h2>
            <p className="text-red-500 text-sm">{user?.role_name || 'Operatör'}</p>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800">{formatDate(currentDate)}</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => navigateDate(-1)}
              className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center hover:bg-teal-600"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={() => setViewMode('gun')}
              className={`px-4 py-2 rounded text-sm font-medium ${viewMode === 'gun' ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Gün
            </button>
            <button 
              onClick={() => setViewMode('hafta')}
              className={`px-4 py-2 rounded text-sm font-medium ${viewMode === 'hafta' ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Hafta
            </button>
            <button 
              onClick={() => setViewMode('ay')}
              className={`px-4 py-2 rounded text-sm font-medium ${viewMode === 'ay' ? 'bg-teal-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Ay
            </button>
            <button 
              onClick={() => navigateDate(1)}
              className="w-8 h-8 rounded-full bg-teal-500 text-white flex items-center justify-center hover:bg-teal-600"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-5 bg-gradient-to-r from-red-500 to-red-600 text-white font-medium text-sm">
            <div className="p-4">Emir No</div>
            <div className="p-4">Ürün-İşlem</div>
            <div className="p-4 text-center">Miktar</div>
            <div className="p-4 text-center">Termin</div>
            <div className="p-4 text-center">İşlem</div>
          </div>

          {/* Table Body */}
          {operatorOrders.length > 0 ? (
            operatorOrders.map((order) => (
              <div key={order.order_id} className="grid grid-cols-5 border-b border-gray-100 hover:bg-gray-50">
                <div className="p-4 text-gray-800 font-mono">{order.order_number}</div>
                <div className="p-4 text-gray-600">
                  <div>{order.product_code}</div>
                  <div className="text-xs text-gray-400">{getCellName(order.cell_id)}</div>
                </div>
                <div className="p-4 text-center text-gray-800">{order.quantity}</div>
                <div className="p-4 text-center text-gray-600">
                  {new Date(order.updated_at).toLocaleDateString('tr-TR')}
                </div>
                <div className="p-4 flex items-center justify-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded" title="Düzenle">
                    <Wrench size={18} className="text-gray-500" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded" title="Araçlar">
                    <WrenchIcon size={18} className="text-gray-500" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded" title="Daha Fazla">
                    <MoreVertical size={18} className="text-gray-500" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              Kayıt Yok !
            </div>
          )}
        </div>

        {/* Floating Action Buttons */}
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-white rounded-full shadow-lg px-4 py-2">
          <button className="p-2 hover:bg-gray-100 rounded-full" title="Arac 1">
            <Wrench size={24} className="text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full" title="Arac 2">
            <WrenchIcon size={24} className="text-gray-600" />
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-full" title="Menu">
            <MoreVertical size={24} className="text-gray-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OperatorPanel;
