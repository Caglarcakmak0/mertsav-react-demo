import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { LayoutGrid, Save } from 'lucide-react';
import clsx from 'clsx';

const SQDCBoard = () => {
    const { data, addSQDC } = useData();
    const { user } = useAuth();
    
    // Default to today
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedCell, setSelectedCell] = useState(null); // For editing

    const [editForm, setEditForm] = useState({});

    const getRecord = (cellId) => {
        return (data.sqdc || []).find(s => s.cell_id === cellId && s.record_date === selectedDate);
    };

    const openEdit = (cell) => {
        const record = getRecord(cell.cell_id) || {
            safety_issues: false,
            quality_ncr_count: 0,
            target_qty: cell.daily_target || 170,
            actual_qty: 0,
            scrap_count: 0
        };
        setSelectedCell(cell);
        setEditForm(record);
    };

    const handleSave = () => {
        addSQDC({
            ...editForm,
            cell_id: selectedCell.cell_id,
            record_date: selectedDate,
            created_by: user.user_id
        });
        setSelectedCell(null);
    };

    const Indicator = ({ label, status, value }) => (
        <div className={clsx("flex flex-col items-center justify-center p-3 rounded border w-16 h-20", {
            'bg-green-600/20 border-green-600 text-green-400': status === 'ok',
            'bg-red-600/20 border-red-600 text-red-400': status === 'bad',
            'bg-slate-700 border-slate-600 text-slate-500': status === 'none'
        })}>
            <span className="text-2xl font-black">{label}</span>
            <span className="text-xs font-mono">{value}</span>
        </div>
    );

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <LayoutGrid className="h-6 w-6 text-teal-400" />
                    SQDC Performans Panosu
                </h1>
                <input 
                    type="date" 
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="bg-slate-800 border border-slate-600 rounded p-2 text-white"
                />
            </div>

            {selectedCell && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 p-6 rounded-lg w-full max-w-md border border-slate-700 shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">{selectedCell.cell_name} - Günlük Giriş</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <label>Safety (İş Kazası Var mı?)</label>
                                <input 
                                    type="checkbox" 
                                    checked={editForm.safety_issues} 
                                    onChange={e => setEditForm({...editForm, safety_issues: e.target.checked})}
                                    className="w-5 h-5"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Quality (NCR Sayısı)</label>
                                <input 
                                    type="number" 
                                    value={editForm.quality_ncr_count}
                                    onChange={e => setEditForm({...editForm, quality_ncr_count: parseInt(e.target.value)})}
                                    className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Delivery (Hedef)</label>
                                    <input 
                                        type="number" 
                                        value={editForm.target_qty}
                                        onChange={e => setEditForm({...editForm, target_qty: parseInt(e.target.value)})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Delivery (Gerçek)</label>
                                    <input 
                                        type="number" 
                                        value={editForm.actual_qty}
                                        onChange={e => setEditForm({...editForm, actual_qty: parseInt(e.target.value)})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Cost (Hurda Sayısı)</label>
                                <input 
                                    type="number" 
                                    value={editForm.scrap_count}
                                    onChange={e => setEditForm({...editForm, scrap_count: parseInt(e.target.value)})}
                                    className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                />
                            </div>
                            <div className="flex gap-2 pt-4">
                                <button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2 rounded">Kaydet</button>
                                <button onClick={() => setSelectedCell(null)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded">İptal</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {data.cells.map(cell => {
                    const record = getRecord(cell.cell_id);
                    // Determine status colors
                    const sStatus = record?.safety_issues ? 'bad' : 'ok';
                    const qStatus = (record?.quality_ncr_count || 0) > 0 ? 'bad' : 'ok';
                    const dStatus = (record?.actual_qty || 0) >= (record?.target_qty || 1) ? 'ok' : 'bad';
                    const cStatus = (record?.scrap_count || 0) > 0 ? 'bad' : 'ok';
                    
                    // If no record, show grey
                    const hasRecord = !!record;

                    return (
                        <div 
                           key={cell.cell_id} 
                           onClick={() => openEdit(cell)}
                           className="bg-slate-800 p-4 rounded-lg border border-slate-700 hover:border-blue-500 cursor-pointer transition relative group"
                        >
                            <h3 className="font-bold text-center mb-4">{cell.cell_name}</h3>
                            <div className="flex justify-between gap-1">
                                <Indicator label="S" status={hasRecord ? sStatus : 'none'} value={hasRecord ? (record.safety_issues ? 'FAIL' : 'OK') : '-'} />
                                <Indicator label="Q" status={hasRecord ? qStatus : 'none'} value={hasRecord ? record.quality_ncr_count : '-'} />
                                <Indicator label="D" status={hasRecord ? dStatus : 'none'} value={hasRecord ? `${record.actual_qty}/${record.target_qty}` : '-'} />
                                <Indicator label="C" status={hasRecord ? cStatus : 'none'} value={hasRecord ? record.scrap_count : '-'} />
                            </div>
                            <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition rounded-lg pointer-events-none"></div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default SQDCBoard;
