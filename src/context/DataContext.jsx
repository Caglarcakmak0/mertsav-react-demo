import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

// Initial seed data based on SQL schema
const INITIAL_DATA = {
  roles: [
    { role_code: 'ADMIN', role_name: 'Sistem Yöneticisi', description: 'Tüm yetkiler' },
    { role_code: 'TAKIM_SEFI', role_name: 'Takım Şefi', description: 'Kit dağıtımı, iş emri atama' },
    { role_code: 'HUCRE_LIDERI', role_name: 'Hücre Lideri', description: 'WIP yönetimi, HOLD açma' },
    { role_code: 'OPERATOR', role_name: 'Operatör', description: 'İş alma, durum güncelleme' },
    { role_code: 'KALITE', role_name: 'Kalite Kontrol', description: 'Ara kontrol, final kontrol' },
    { role_code: 'FINAL_OPERATOR', role_name: 'Final Montaj Operatörü', description: 'Final montaj' }
  ],
  cells: [
    { cell_id: 1, cell_code: 'H1', cell_name: 'Hücre 1', operation_name: 'Şarjör Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false },
    { cell_id: 2, cell_code: 'H2', cell_name: 'Hücre 2', operation_name: 'Piston Grubu', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false },
    { cell_id: 3, cell_code: 'H3', cell_name: 'Hücre 3', operation_name: 'Gez & Arpacık', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false },
    { cell_id: 4, cell_code: 'H4', cell_name: 'Hücre 4', operation_name: 'Tetik Mekanizma', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false },
    { cell_id: 5, cell_code: 'H5', cell_name: 'Hücre 5', operation_name: 'Kabza Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false },
    { cell_id: 6, cell_code: 'H6', cell_name: 'Hücre 6', operation_name: 'Namlu Grubu', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false },
    { cell_id: 7, cell_code: 'H7', cell_name: 'Hücre 7', operation_name: 'Mekanizma Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false },
    { cell_id: 8, cell_code: 'H8', cell_name: 'Hücre 8 - Final', operation_name: 'Final Montaj + Birleştirme', operator_count: 2, wip_limit: 4, daily_target: 170, is_final_cell: true }
  ],
  users: [
    { user_id: 1, username: 'admin', password: 'admin123', full_name: 'Sistem Yöneticisi', role_code: 'ADMIN', is_active: true }
  ],
  orders: [], // WorkOrders
  kits: [],
  ncr: [],
  trainings: [],
  training_signatures: []
};

export const DataProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    const stored = localStorage.getItem('mes_db');
    return stored ? JSON.parse(stored) : INITIAL_DATA;
  });

  // Persist to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('mes_db', JSON.stringify(data));
  }, [data]);

  // --- CRUD Operations ---
  
  const addOrder = (order) => {
    const newOrder = {
      ...order,
      order_id: Date.now(), // Simple ID generation
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status_code: 'KIT_BEKLIYOR'
    };
    setData(prev => ({ ...prev, orders: [...prev.orders, newOrder] }));
    return newOrder;
  };

  const updateOrder = (orderId, updates) => {
    setData(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.order_id === orderId ? { ...o, ...updates, updated_at: new Date().toISOString() } : o)
    }));
  };

  const updateOrderStatus = (orderId, newStatus, userId, notes = '') => {
      // Find order to get old status
      const order = data.orders.find(o => o.order_id === orderId);
      if(!order) return;

      // Add to history (if we implemented history table)
      
      updateOrder(orderId, { status_code: newStatus });
  };

  const updateCell = (cellId, updates) => {
    setData(prev => ({
      ...prev,
      cells: prev.cells.map(c => c.cell_id === cellId ? { ...c, ...updates, updated_at: new Date().toISOString() } : c)
    }));
  };

  const addKit = (kit) => {
    const newKit = {
      ...kit,
      kit_id: Date.now(),
      created_at: new Date().toISOString(),
      status: 'HAZIRLANIYOR'
    };
    setData(prev => ({ ...prev, kits: [...prev.kits, newKit] }));
  };

  const updateKit = (kitId, updates) => {
    setData(prev => ({
      ...prev,
      kits: prev.kits.map(k => k.kit_id === kitId ? { ...k, ...updates, updated_at: new Date().toISOString() } : k)
    }));
  };

  const addNCR = (ncr) => {
    const newNCR = {
      ...ncr,
      ncr_id: Date.now(),
      created_at: new Date().toISOString(),
      status: 'ACIK'
    };
    setData(prev => ({ ...prev, ncr: [...prev.ncr, newNCR] }));
    // Automatically set order to HOLD
    updateOrderStatus(ncr.order_id, 'HOLD', ncr.created_by);
  };

  const updateNCR = (ncrId, updates) => {
    setData(prev => ({
      ...prev,
      ncr: prev.ncr.map(n => n.ncr_id === ncrId ? { ...n, ...updates, resolved_at: updates.status === 'KAPALI' ? new Date().toISOString() : null } : n)
    }));
  };

  const signTraining = (trainingId, userId) => {
    const newSignature = {
      signature_id: Date.now(),
      training_id: trainingId,
      user_id: userId,
      signed_at: new Date().toISOString()
    };
    setData(prev => ({ ...prev, training_signatures: [...prev.training_signatures, newSignature] }));
  };

  const addSQDC = (record) => {
      const newRecord = {
          ...record,
          sqdc_id: Date.now(),
          created_at: new Date().toISOString()
      };
      // Check if exists for this date/cell
      const exists = data.sqdc?.find(s => s.cell_id === record.cell_id && s.record_date === record.record_date);
      if (exists) {
          updateSQDC(exists.sqdc_id, record);
      } else {
          setData(prev => ({ ...prev, sqdc: [...(prev.sqdc || []), newRecord] }));
      }
  };

  const updateSQDC = (id, updates) => {
      setData(prev => ({
          ...prev,
          sqdc: (prev.sqdc || []).map(s => s.sqdc_id === id ? { ...s, ...updates } : s)
      }));
  };

  // Helper to get stats
  const getStats = () => {
    const activeOrders = data.orders.filter(o => o.status_code !== 'TAMAMLANDI').length;
    const wipCount = data.orders.filter(o => ['MONTAJDA','ARA_KONTROL','FINAL_MONTAJ','FONKSIYON_TEST','REWORK'].includes(o.status_code)).length;
    const holdCount = data.orders.filter(o => o.status_code === 'HOLD').length;
    const kitWaiting = data.orders.filter(o => o.status_code === 'KIT_BEKLIYOR').length;
    
    return { activeOrders, wipCount, holdCount, kitWaiting };
  };

  return (
    <DataContext.Provider value={{ data, addOrder, updateOrder, updateOrderStatus, updateCell, addKit, updateKit, addNCR, updateNCR, signTraining, addSQDC, updateSQDC, getStats }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
