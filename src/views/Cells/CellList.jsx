import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Save, Users, Target, Activity, CheckCircle, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

const CellList = () => {
  const { data, updateCell } = useData();
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const startEdit = (cell) => {
    setEditingId(cell.cell_id);
    setEditForm(cell);
  };

  const saveEdit = () => {
    updateCell(editingId, {
      operator_count: parseInt(editForm.operator_count),
      wip_limit: parseInt(editForm.wip_limit),
      daily_target: parseInt(editForm.daily_target)
    });
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  // Calculate WIP and completed today for each cell
  const getCellStats = (cellId) => {
    const wipStatuses = ['MONTAJDA', 'ARA_KONTROL', 'FINAL_MONTAJ', 'FONKSIYON_TEST', 'REWORK'];
    const today = new Date().toISOString().split('T')[0];
    
    const currentWip = data.orders.filter(o => 
      o.cell_id === cellId && wipStatuses.includes(o.status_code)
    ).length;

    const completedToday = data.orders.filter(o => 
      o.cell_id === cellId && 
      o.status_code === 'TAMAMLANDI' && 
      o.updated_at?.startsWith(today)
    ).length;

    return { currentWip, completedToday };
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
        <Activity className="h-6 w-6 text-blue-400" />
        İş İstasyonu Yönetimi
        <span className="text-sm font-normal text-slate-500 ml-2">WIP / Hedef / Personel</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.cells.map(cell => {
          const stats = getCellStats(cell.cell_id);
          const wipPercent = (stats.currentWip / cell.wip_limit) * 100;
          const wipStatus = wipPercent >= 100 ? 'over' : wipPercent >= 80 ? 'warning' : 'ok';
          const targetMet = stats.completedToday >= cell.daily_target;

          return (
            <div key={cell.cell_id} className="bg-slate-800 rounded-lg p-6 border border-slate-700 shadow-lg relative overflow-hidden group">
              {/* Status Indicator */}
              <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-20 ${cell.is_final_cell ? 'bg-green-500' : 'bg-blue-500'}`}></div>

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      {cell.cell_name}
                      {cell.is_final_cell && (
                        <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/30">Final</span>
                      )}
                    </h3>
                    <p className="text-sm text-slate-400">{cell.operation_name}</p>
                  </div>
                  <div className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-slate-300 border border-slate-700">
                    {cell.cell_code}
                  </div>
                </div>

                {editingId === cell.cell_id ? (
                  <div className="space-y-3 bg-slate-900/50 p-3 rounded-lg border border-slate-700">
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Operatör Sayısı</label>
                      <input 
                        type="number" 
                        className="w-full bg-slate-800 border-slate-600 rounded text-sm p-1"
                        value={editForm.operator_count}
                        onChange={e => setEditForm({...editForm, operator_count: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">WIP Limiti</label>
                      <input 
                        type="number" 
                        className="w-full bg-slate-800 border-slate-600 rounded text-sm p-1"
                        value={editForm.wip_limit}
                        onChange={e => setEditForm({...editForm, wip_limit: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">Günlük Hedef</label>
                      <input 
                        type="number" 
                        className="w-full bg-slate-800 border-slate-600 rounded text-sm p-1"
                        value={editForm.daily_target}
                        onChange={e => setEditForm({...editForm, daily_target: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button onClick={saveEdit} className="flex-1 bg-green-600 hover:bg-green-500 text-white text-xs py-1.5 rounded flex items-center justify-center gap-1">
                        <Save className="h-3 w-3" /> Kaydet
                      </button>
                      <button onClick={cancelEdit} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white text-xs py-1.5 rounded">
                        İptal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="bg-slate-900 p-2 rounded text-center">
                        <Users className="h-4 w-4 mx-auto text-blue-400 mb-1" />
                        <div className="text-lg font-bold text-white">{cell.operator_count}</div>
                        <div className="text-[10px] text-slate-500">Operatör</div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded text-center">
                        <Activity className="h-4 w-4 mx-auto text-yellow-400 mb-1" />
                        <div className="text-lg font-bold text-white">{cell.wip_limit}</div>
                        <div className="text-[10px] text-slate-500">WIP Limit</div>
                      </div>
                      <div className="bg-slate-900 p-2 rounded text-center">
                        <Target className="h-4 w-4 mx-auto text-green-400 mb-1" />
                        <div className="text-lg font-bold text-white">{cell.daily_target}</div>
                        <div className="text-[10px] text-slate-500">Hedef</div>
                      </div>
                    </div>

                    {/* WIP Status */}
                    <div className="bg-slate-900 p-3 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-slate-500">Anlık WIP</span>
                        <span className={clsx("font-bold text-lg", {
                          'text-red-400': wipStatus === 'over',
                          'text-yellow-400': wipStatus === 'warning',
                          'text-green-400': wipStatus === 'ok'
                        })}>
                          {stats.currentWip} / {cell.wip_limit}
                        </span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div 
                          className={clsx("h-2 rounded-full transition-all", {
                            'bg-red-500': wipStatus === 'over',
                            'bg-yellow-500': wipStatus === 'warning',
                            'bg-green-500': wipStatus === 'ok'
                          })}
                          style={{ width: `${Math.min(wipPercent, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Completed Today */}
                    <div className="flex justify-between items-center bg-slate-900 p-3 rounded-lg">
                      <span className="text-sm text-slate-400">Bugün Tamamlanan</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{stats.completedToday}</span>
                        {targetMet ? (
                          <CheckCircle className="h-4 w-4 text-green-400" />
                        ) : (
                          <span className="text-xs text-slate-500">/ {cell.daily_target}</span>
                        )}
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => startEdit(cell)}
                      className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded transition border border-slate-600"
                    >
                      Düzenle
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CellList;
