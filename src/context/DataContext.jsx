import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

// Initial seed data based on SQL schema
const INITIAL_DATA = {
  roles: [
    { role_code: 'ADMIN', role_name: 'Sistem Yöneticisi', description: 'Tüm yetkiler' },
    { role_code: 'TAKIM_SEFI', role_name: 'Takım Şefi', description: 'Kit dağıtımı, iş emri atama' },
    { role_code: 'HUCRE_LIDERI', role_name: 'Hat Lideri', description: 'WIP yönetimi, HOLD açma' },
    { role_code: 'OPERATOR', role_name: 'Operatör', description: 'İş alma, durum güncelleme' },
    { role_code: 'KALITE', role_name: 'Kalite Kontrol', description: 'Ara kontrol, final kontrol' },
    { role_code: 'FINAL_OPERATOR', role_name: 'Final Montaj Operatörü', description: 'Final montaj' }
  ],
  cells: [
    { cell_id: 1, cell_code: 'H1', cell_name: 'Hat 1', operation_name: 'Şarjör Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 2, cell_code: 'H2', cell_name: 'Hat 2', operation_name: 'Piston Grubu', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 3, cell_code: 'H3', cell_name: 'Hat 3', operation_name: 'Gez & Arpacık', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 4, cell_code: 'H4', cell_name: 'Hat 4', operation_name: 'Tetik Mekanizma', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 5, cell_code: 'H5', cell_name: 'Hat 5', operation_name: 'Kabza Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 6, cell_code: 'H6', cell_name: 'Hat 6', operation_name: 'Namlu Grubu', operator_count: 4, wip_limit: 8, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 7, cell_code: 'H7', cell_name: 'Hat 7', operation_name: 'Mekanizma Grubu', operator_count: 2, wip_limit: 6, daily_target: 170, is_final_cell: false, is_active: true },
    { cell_id: 8, cell_code: 'H8', cell_name: 'Hat 8 - Final', operation_name: 'Final Montaj + Birleştirme', operator_count: 2, wip_limit: 4, daily_target: 170, is_final_cell: true, is_active: true }
  ],
  users: [
    { user_id: 1, username: 'admin', password: 'admin123', full_name: 'Ahmet Yılmaz', role_code: 'ADMIN', is_active: true },
    { user_id: 2, username: 'takim1', password: '123456', full_name: 'Mehmet Demir', role_code: 'TAKIM_SEFI', is_active: true },
    { user_id: 3, username: 'lider1', password: '123456', full_name: 'Ali Kaya', role_code: 'HUCRE_LIDERI', is_active: true },
    { user_id: 4, username: 'op1', password: '123456', full_name: 'Veli Yıldız', role_code: 'OPERATOR', is_active: true },
    { user_id: 5, username: 'kalite1', password: '123456', full_name: 'Fatma Şahin', role_code: 'KALITE', is_active: true }
  ],
  orders: [
    { order_id: 1001, order_number: 'IE-2025-0001', product_code: 'MAR556-A1', quantity: 50, priority: 1, status_code: 'MONTAJDA', cell_id: 1, created_by: 2, notes: 'Acil sipariş - TSK', lot_number: 'LOT-2025-001', serial_number: 'SN-00001', kit_complete: true, first_part_approved: true, interim_check_done: false, final_check_done: false, created_at: '2025-01-15T08:00:00Z', updated_at: '2025-01-20T14:30:00Z' },
    { order_id: 1002, order_number: 'IE-2025-0002', product_code: 'MAR556-A1', quantity: 100, priority: 2, status_code: 'ARA_KONTROL', cell_id: 2, created_by: 2, notes: '', lot_number: 'LOT-2025-002', serial_number: 'SN-00051', kit_complete: true, first_part_approved: true, interim_check_done: true, final_check_done: false, created_at: '2025-01-16T09:00:00Z', updated_at: '2025-01-21T10:00:00Z' },
    { order_id: 1003, order_number: 'IE-2025-0003', product_code: 'MAR556-A2', quantity: 75, priority: 3, status_code: 'KIT_BEKLIYOR', cell_id: 3, created_by: 2, notes: 'Standart sipariş', lot_number: 'LOT-2025-003', serial_number: '', kit_complete: false, first_part_approved: false, interim_check_done: false, final_check_done: false, created_at: '2025-01-17T10:00:00Z', updated_at: '2025-01-17T10:00:00Z' },
    { order_id: 1004, order_number: 'IE-2025-0004', product_code: 'MAR556-A1', quantity: 25, priority: 1, status_code: 'HOLD', cell_id: 4, created_by: 2, notes: 'Kalite problemi', lot_number: 'LOT-2025-004', serial_number: 'SN-00226', kit_complete: true, first_part_approved: true, interim_check_done: false, final_check_done: false, created_at: '2025-01-18T08:30:00Z', updated_at: '2025-01-22T11:00:00Z' },
    { order_id: 1005, order_number: 'IE-2025-0005', product_code: 'MAR556-A3', quantity: 200, priority: 3, status_code: 'FINAL_MONTAJ', cell_id: 8, created_by: 2, notes: '', lot_number: 'LOT-2025-005', serial_number: 'SN-00251', kit_complete: true, first_part_approved: true, interim_check_done: true, final_check_done: false, created_at: '2025-01-19T07:00:00Z', updated_at: '2025-01-23T09:00:00Z' },
    { order_id: 1006, order_number: 'IE-2025-0006', product_code: 'MAR556-A1', quantity: 50, priority: 2, status_code: 'KIT_DAGITILDI', cell_id: 5, created_by: 2, notes: '', lot_number: 'LOT-2025-006', serial_number: 'SN-00451', kit_complete: true, first_part_approved: false, interim_check_done: false, final_check_done: false, created_at: '2025-01-20T08:00:00Z', updated_at: '2025-01-24T08:00:00Z' },
    { order_id: 1007, order_number: 'IE-2025-0007', product_code: 'MAR556-A2', quantity: 30, priority: 3, status_code: 'REWORK', cell_id: 6, created_by: 2, notes: 'Tetik grubu değişimi', lot_number: 'LOT-2025-007', serial_number: 'SN-00501', kit_complete: true, first_part_approved: true, interim_check_done: true, final_check_done: false, created_at: '2025-01-21T09:00:00Z', updated_at: '2025-01-25T10:00:00Z' },
    { order_id: 1008, order_number: 'IE-2025-0008', product_code: 'MAR556-A1', quantity: 150, priority: 2, status_code: 'TAMAMLANDI', cell_id: 8, created_by: 2, notes: 'Tamamlandı', lot_number: 'LOT-2025-008', serial_number: 'SN-00531', kit_complete: true, first_part_approved: true, interim_check_done: true, final_check_done: true, created_at: '2025-01-10T08:00:00Z', updated_at: '2025-01-20T16:00:00Z' },
    { order_id: 1009, order_number: 'IE-2025-0009', product_code: 'MAR556-A3', quantity: 80, priority: 3, status_code: 'FINAL_BEKLIYOR', cell_id: 7, created_by: 2, notes: '', lot_number: 'LOT-2025-009', serial_number: 'SN-00681', kit_complete: true, first_part_approved: true, interim_check_done: true, final_check_done: false, created_at: '2025-01-22T08:00:00Z', updated_at: '2025-01-26T14:00:00Z' },
    { order_id: 1010, order_number: 'IE-2025-0010', product_code: 'MAR556-A1', quantity: 45, priority: 4, status_code: 'KIT_BEKLIYOR', cell_id: 1, created_by: 2, notes: 'Düşük öncelik', lot_number: 'LOT-2025-010', serial_number: '', kit_complete: false, first_part_approved: false, interim_check_done: false, final_check_done: false, created_at: '2025-01-23T10:00:00Z', updated_at: '2025-01-23T10:00:00Z' }
  ],
  kits: [
    { kit_id: 2001, kit_number: 'K-IE-2025-0001', order_id: 1001, status: 'DAGITILDI', missing_items: '', notes: '', lot_number: 'LOT-2025-001', serial_number: 'SN-00001', created_by: 2, distributed_by: 2, distributed_at: '2025-01-18T08:00:00Z', created_at: '2025-01-15T08:30:00Z' },
    { kit_id: 2002, kit_number: 'K-IE-2025-0002', order_id: 1002, status: 'DAGITILDI', missing_items: '', notes: '', lot_number: 'LOT-2025-002', serial_number: 'SN-00051', created_by: 2, distributed_by: 2, distributed_at: '2025-01-19T09:00:00Z', created_at: '2025-01-16T09:30:00Z' },
    { kit_id: 2003, kit_number: 'K-IE-2025-0003', order_id: 1003, status: 'EKSIK', missing_items: 'Tetik Grubu, Pim Seti', notes: 'Tedarik bekleniyor', lot_number: 'LOT-2025-003', serial_number: '', created_by: 2, created_at: '2025-01-17T10:30:00Z' },
    { kit_id: 2004, kit_number: 'K-IE-2025-0004', order_id: 1004, status: 'DAGITILDI', missing_items: '', notes: '', lot_number: 'LOT-2025-004', serial_number: 'SN-00226', created_by: 2, distributed_by: 2, distributed_at: '2025-01-20T08:00:00Z', created_at: '2025-01-18T09:00:00Z' },
    { kit_id: 2005, kit_number: 'K-IE-2025-0005', order_id: 1005, status: 'DAGITILDI', missing_items: '', notes: '', lot_number: 'LOT-2025-005', serial_number: 'SN-00251', created_by: 2, distributed_by: 2, distributed_at: '2025-01-21T07:30:00Z', created_at: '2025-01-19T07:30:00Z' },
    { kit_id: 2006, kit_number: 'K-IE-2025-0006', order_id: 1006, status: 'DAGITILDI', missing_items: '', notes: '', lot_number: 'LOT-2025-006', serial_number: 'SN-00451', created_by: 2, distributed_by: 2, distributed_at: '2025-01-24T08:00:00Z', created_at: '2025-01-20T08:30:00Z' },
    { kit_id: 2007, kit_number: 'K-IE-2025-0007', order_id: 1007, status: 'TAM', missing_items: '', notes: '', lot_number: 'LOT-2025-007', serial_number: 'SN-00501', created_by: 2, created_at: '2025-01-21T09:30:00Z' },
    { kit_id: 2008, kit_number: 'K-IE-2025-0010', order_id: 1010, status: 'HAZIRLANIYOR', missing_items: 'Gövde, Namlu', notes: 'Malzeme siparişi verildi', lot_number: 'LOT-2025-010', serial_number: '', created_by: 2, created_at: '2025-01-23T10:30:00Z' }
  ],
  ncr: [
    { ncr_id: 3001, ncr_number: 'NCR-2025-0001', order_id: 1004, cell_id: 4, reason_code: 'OLCU_DISI', reason_detail: 'Tetik mekanizmasında ölçü sapması tespit edildi', status: 'ACIK', action_taken: '', resolution_notes: '', created_by: 5, created_at: '2025-01-22T11:00:00Z' },
    { ncr_id: 3002, ncr_number: 'NCR-2025-0002', order_id: 1007, cell_id: 6, reason_code: 'YUZEY_HATASI', reason_detail: 'Namlu yüzeyinde çizik', status: 'REWORK', action_taken: 'Yeniden işleme alındı', resolution_notes: '', created_by: 5, created_at: '2025-01-25T10:00:00Z' },
    { ncr_id: 3003, ncr_number: 'NCR-2025-0003', order_id: 1008, cell_id: 8, reason_code: 'EKSIK_PARCA', reason_detail: 'Pim eksik montaj', status: 'KAPALI', action_taken: 'Pim eklendi', resolution_notes: 'Kontrol edildi, OK', created_by: 5, resolved_by: 3, resolved_at: '2025-01-19T14:00:00Z', created_at: '2025-01-18T16:00:00Z' }
  ],
  trainings: [
    { training_id: 4001, title: 'İş Güvenliği Temel Eğitimi', summary: 'Atölye kuralları, KKD kullanımı ve acil durum prosedürleri', training_date: '2025-01-10', target_group: 'TÜM PERSONEL', created_by: 1, created_at: '2025-01-05T08:00:00Z' },
    { training_id: 4002, title: '5S Standartları', summary: 'Seiri, Seiton, Seiso, Seiketsu, Shitsuke - Düzen ve temizlik', training_date: '2025-01-12', target_group: 'OPERATÖR', created_by: 1, created_at: '2025-01-08T08:00:00Z' },
    { training_id: 4003, title: 'MAR556 Montaj Talimatı v2', summary: 'Yeni tetik grubu montaj prosedürü değişikliği', training_date: '2025-01-15', target_group: 'MONTAJ EKİBİ', created_by: 2, created_at: '2025-01-12T08:00:00Z' },
    { training_id: 4004, title: 'Kalite Kontrol Prosedürleri', summary: 'Ara kontrol ve final kontrol adımları', training_date: '2025-01-20', target_group: 'KALİTE', created_by: 1, created_at: '2025-01-18T08:00:00Z' }
  ],
  training_signatures: [
    { signature_id: 5001, training_id: 4001, user_id: 1, signed_at: '2025-01-10T09:00:00Z' },
    { signature_id: 5002, training_id: 4001, user_id: 2, signed_at: '2025-01-10T09:15:00Z' },
    { signature_id: 5003, training_id: 4001, user_id: 3, signed_at: '2025-01-10T09:30:00Z' },
    { signature_id: 5004, training_id: 4001, user_id: 4, signed_at: '2025-01-10T09:45:00Z' },
    { signature_id: 5005, training_id: 4002, user_id: 4, signed_at: '2025-01-12T10:00:00Z' },
    { signature_id: 5006, training_id: 4003, user_id: 2, signed_at: '2025-01-15T08:30:00Z' },
    { signature_id: 5007, training_id: 4003, user_id: 3, signed_at: '2025-01-15T08:45:00Z' },
    { signature_id: 5008, training_id: 4003, user_id: 4, signed_at: '2025-01-15T09:00:00Z' }
  ],
  order_history: [
    { history_id: 6001, order_id: 1001, old_status: 'KIT_BEKLIYOR', new_status: 'KIT_DAGITILDI', changed_by: 2, notes: 'Kit dağıtıldı', created_at: '2025-01-18T08:00:00Z' },
    { history_id: 6002, order_id: 1001, old_status: 'KIT_DAGITILDI', new_status: 'MONTAJDA', changed_by: 4, notes: 'Montaj başladı', created_at: '2025-01-18T08:30:00Z' },
    { history_id: 6003, order_id: 1002, old_status: 'MONTAJDA', new_status: 'ARA_KONTROL', changed_by: 3, notes: 'Ara kontrole gönderildi', created_at: '2025-01-21T10:00:00Z' },
    { history_id: 6004, order_id: 1004, old_status: 'MONTAJDA', new_status: 'HOLD', changed_by: 5, notes: 'NCR açıldı - ölçü problemi', created_at: '2025-01-22T11:00:00Z' },
    { history_id: 6005, order_id: 1005, old_status: 'ARA_KONTROL', new_status: 'FINAL_MONTAJ', changed_by: 3, notes: 'Final montaja aktarıldı', created_at: '2025-01-23T09:00:00Z' },
    { history_id: 6006, order_id: 1007, old_status: 'HOLD', new_status: 'REWORK', changed_by: 3, notes: 'Rework başlatıldı', created_at: '2025-01-25T10:30:00Z' },
    { history_id: 6007, order_id: 1008, old_status: 'FINAL_MONTAJ', new_status: 'TAMAMLANDI', changed_by: 3, notes: 'Tamamlandı', created_at: '2025-01-20T16:00:00Z' }
  ],
  sqdc: [
    { sqdc_id: 7001, cell_id: 1, record_date: '2025-01-28', shift: 'GUNDUZ', safety_issues: false, safety_notes: '', quality_ncr_count: 0, quality_rework_count: 1, target_qty: 170, actual_qty: 165, scrap_count: 0, created_by: 3, created_at: '2025-01-28T16:00:00Z' },
    { sqdc_id: 7002, cell_id: 2, record_date: '2025-01-28', shift: 'GUNDUZ', safety_issues: false, safety_notes: '', quality_ncr_count: 1, quality_rework_count: 0, target_qty: 170, actual_qty: 168, scrap_count: 0, created_by: 3, created_at: '2025-01-28T16:00:00Z' },
    { sqdc_id: 7003, cell_id: 3, record_date: '2025-01-28', shift: 'GUNDUZ', safety_issues: false, safety_notes: '', quality_ncr_count: 0, quality_rework_count: 0, target_qty: 170, actual_qty: 172, scrap_count: 0, created_by: 3, created_at: '2025-01-28T16:00:00Z' },
    { sqdc_id: 7004, cell_id: 4, record_date: '2025-01-28', shift: 'GUNDUZ', safety_issues: true, safety_notes: 'Eldiven yırtılması - minor', quality_ncr_count: 1, quality_rework_count: 2, target_qty: 170, actual_qty: 150, scrap_count: 1, created_by: 3, created_at: '2025-01-28T16:00:00Z' },
    { sqdc_id: 7005, cell_id: 8, record_date: '2025-01-28', shift: 'GUNDUZ', safety_issues: false, safety_notes: '', quality_ncr_count: 0, quality_rework_count: 0, target_qty: 170, actual_qty: 170, scrap_count: 0, created_by: 3, created_at: '2025-01-28T16:00:00Z' },
    { sqdc_id: 7006, cell_id: 1, record_date: '2025-01-27', shift: 'GUNDUZ', safety_issues: false, safety_notes: '', quality_ncr_count: 0, quality_rework_count: 0, target_qty: 170, actual_qty: 175, scrap_count: 0, created_by: 3, created_at: '2025-01-27T16:00:00Z' },
    { sqdc_id: 7007, cell_id: 2, record_date: '2025-01-27', shift: 'GECE', safety_issues: false, safety_notes: '', quality_ncr_count: 0, quality_rework_count: 1, target_qty: 100, actual_qty: 98, scrap_count: 0, created_by: 4, created_at: '2025-01-28T06:00:00Z' }
  ]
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

      // Add to history
      const historyEntry = {
        history_id: Date.now(),
        order_id: orderId,
        old_status: order.status_code,
        new_status: newStatus,
        changed_by: userId,
        notes: notes,
        created_at: new Date().toISOString()
      };
      setData(prev => ({ ...prev, order_history: [...(prev.order_history || []), historyEntry] }));
      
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
