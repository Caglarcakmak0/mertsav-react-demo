import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { LayoutGrid, Save, List, Calendar } from 'lucide-react';
import clsx from 'clsx';

const SQDCBoard = () => {
    const { data, addSQDC } = useData();
    const { user } = useAuth();
    
    // Default to today
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedCell, setSelectedCell] = useState(null);
    const [selectedShift, setSelectedShift] = useState('GUNDUZ');
    const [showHistory, setShowHistory] = useState(false);

    const [editForm, setEditForm] = useState({});

    const getRecord = (cellId) => {
        return (data.sqdc || []).find(s => s.cell_id === cellId && s.record_date === selectedDate && s.shift === selectedShift);
    };

    const openEdit = (cell) => {
        const record = getRecord(cell.cell_id) || {
            safety_issues: false,
            safety_notes: '',
            quality_ncr_count: 0,
            quality_rework_count: 0,
            target_qty: cell.daily_target || 170,
            actual_qty: 0,
            scrap_count: 0,
            shift: selectedShift
        };
        setSelectedCell(cell);
        setEditForm(record);
    };

    const handleSave = () => {
        addSQDC({
            ...editForm,
            cell_id: selectedCell.cell_id,
            record_date: selectedDate,
            shift: selectedShift,
            created_by: user.user_id
        });
        setSelectedCell(null);
    };

    // Get all SQDC records sorted by date
    const historyRecords = (data.sqdc || [])
        .sort((a, b) => new Date(b.record_date) - new Date(a.record_date))
        .slice(0, 20);

    // Get cell name
    const getCellName = (cellId) => {
        const cell = data.cells.find(c => c.cell_id === cellId);
        return cell?.cell_code || '-';
    };

    // Get user name
    const getUserName = (userId) => {
        const u = data.users?.find(u => u.user_id === userId);
        return u?.full_name || '-';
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
                    <span className="text-sm font-normal text-slate-500 ml-2">Safety • Quality • Delivery • Cost</span>
                </h1>
                <div className="flex items-center gap-3">
                    {/* Shift Selector */}
                    <select
                        value={selectedShift}
                        onChange={e => setSelectedShift(e.target.value)}
                        className="bg-slate-800 border border-slate-600 rounded p-2 text-white"
                    >
                        <option value="GUNDUZ">Gündüz Vardiyası</option>
                        <option value="GECE">Gece Vardiyası</option>
                    </select>
                    {/* Date Selector */}
                    <input 
                        type="date" 
                        value={selectedDate}
                        onChange={e => setSelectedDate(e.target.value)}
                        className="bg-slate-800 border border-slate-600 rounded p-2 text-white"
                    />
                    {/* History Toggle */}
                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        className={clsx("px-4 py-2 rounded-lg flex items-center gap-2 transition", {
                            'bg-teal-600 text-white': showHistory,
                            'bg-slate-700 text-slate-300 hover:bg-slate-600': !showHistory
                        })}
                    >
                        <List className="h-4 w-4" /> Geçmiş
                    </button>
                </div>
            </div>

            {selectedCell && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 p-6 rounded-lg w-full max-w-md border border-slate-700 shadow-2xl">
                        <h3 className="text-xl font-bold mb-4">{selectedCell.cell_name} - Günlük Giriş</h3>
                        <div className="text-sm text-slate-400 mb-4">
                            {selectedDate} • {selectedShift === 'GUNDUZ' ? 'Gündüz' : 'Gece'} Vardiyası
                        </div>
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
                                <label className="block text-sm text-slate-400 mb-1">Güvenlik Notu</label>
                                <input 
                                    type="text"
                                    value={editForm.safety_notes || ''}
                                    onChange={e => setEditForm({...editForm, safety_notes: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    placeholder="Varsa açıklama..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Quality (NCR Sayısı)</label>
                                    <input 
                                        type="number" 
                                        value={editForm.quality_ncr_count}
                                        onChange={e => setEditForm({...editForm, quality_ncr_count: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Rework Sayısı</label>
                                    <input 
                                        type="number" 
                                        value={editForm.quality_rework_count || 0}
                                        onChange={e => setEditForm({...editForm, quality_rework_count: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Delivery (Hedef)</label>
                                    <input 
                                        type="number" 
                                        value={editForm.target_qty}
                                        onChange={e => setEditForm({...editForm, target_qty: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-1">Delivery (Gerçek)</label>
                                    <input 
                                        type="number" 
                                        value={editForm.actual_qty}
                                        onChange={e => setEditForm({...editForm, actual_qty: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded p-2"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1">Cost (Hurda Sayısı)</label>
                                <input 
                                    type="number" 
                                    value={editForm.scrap_count}
                                    onChange={e => setEditForm({...editForm, scrap_count: parseInt(e.target.value) || 0})}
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

            {/* Card View */}
            {!showHistory && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {data.cells.map(cell => {
                        const record = getRecord(cell.cell_id);
                        // Determine status colors
                        const sStatus = record?.safety_issues ? 'bad' : 'ok';
                        const qStatus = (record?.quality_ncr_count || 0) > 0 ? 'bad' : 'ok';
                        const dStatus = (record?.actual_qty || 0) >= (record?.target_qty || 1) ? 'ok' : 'bad';
                        const cStatus = (record?.scrap_count || 0) > 0 ? 'bad' : 'ok';
                        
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
            )}

            {/* History Table View */}
            {showHistory && (
                <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-900">
                                <tr>
                                    <th className="text-left p-3 text-slate-400 font-medium">Tarih</th>
                                    <th className="text-left p-3 text-slate-400 font-medium">İş İstasyonu</th>
                                    <th className="text-left p-3 text-slate-400 font-medium">Vardiya</th>
                                    <th className="text-center p-3 text-slate-400 font-medium">Safety</th>
                                    <th className="text-center p-3 text-slate-400 font-medium">Quality</th>
                                    <th className="text-center p-3 text-slate-400 font-medium">Delivery</th>
                                    <th className="text-center p-3 text-slate-400 font-medium">Cost</th>
                                </tr>
                            </thead>
                            <tbody>
                                {historyRecords.map((record, idx) => (
                                    <tr key={idx} className="border-t border-slate-700">
                                        <td className="p-3">
                                            <div className="font-bold text-white">{record.record_date}</div>
                                            <div className="text-xs text-slate-500">{getUserName(record.created_by)}</div>
                                        </td>
                                        <td className="p-3 text-white">{getCellName(record.cell_id)}</td>
                                        <td className="p-3">
                                            <span className={clsx("text-xs px-2 py-0.5 rounded", {
                                                'bg-blue-500/20 text-blue-400': record.shift === 'GUNDUZ',
                                                'bg-slate-600 text-slate-300': record.shift === 'GECE'
                                            })}>
                                                {record.shift === 'GUNDUZ' ? 'Gündüz' : 'Gece'}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            {record.safety_issues ? (
                                                <span className="text-red-400">⚠️</span>
                                            ) : (
                                                <span className="text-green-400">✓</span>
                                            )}
                                            {record.safety_notes && (
                                                <div className="text-xs text-slate-500 mt-1">{record.safety_notes.substring(0, 20)}...</div>
                                            )}
                                        </td>
                                        <td className="p-3 text-center">
                                            {record.quality_ncr_count > 0 ? (
                                                <span className="text-red-400">{record.quality_ncr_count} NCR</span>
                                            ) : (
                                                <span className="text-green-400">✓</span>
                                            )}
                                        </td>
                                        <td className="p-3 text-center">
                                            <span className={record.actual_qty >= record.target_qty ? 'text-green-400' : 'text-yellow-400'}>
                                                {record.actual_qty}/{record.target_qty}
                                            </span>
                                        </td>
                                        <td className="p-3 text-center">
                                            {record.scrap_count > 0 ? (
                                                <span className="text-red-400">Hurda: {record.scrap_count}</span>
                                            ) : record.quality_rework_count > 0 ? (
                                                <span className="text-yellow-400">Rework: {record.quality_rework_count}</span>
                                            ) : (
                                                <span className="text-green-400">✓</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {historyRecords.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="p-8 text-center text-slate-500">
                                            SQDC kaydı bulunamadı.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SQDCBoard;
