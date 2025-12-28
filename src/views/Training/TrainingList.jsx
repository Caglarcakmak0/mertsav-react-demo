import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { FileText, Check, PenTool, Users } from 'lucide-react';
import clsx from 'clsx';

const TrainingList = () => {
    const { data, signTraining } = useData();
    const { user } = useAuth();

    // Default Trainings (since we might start empty)
    const availableTrainings = data.trainings.length > 0 ? data.trainings : [
        { training_id: 1, title: 'İş Güvenliği Temel Eğitimi', summary: 'Atölye kuralları ve KKD kullanımı.', training_date: '2025-01-01', target_group: 'TÜM PERSONEL' },
        { training_id: 2, title: '5S Standartları', summary: 'Düzen, Temizlik ve Disiplin kuralları.', training_date: '2025-01-02', target_group: 'OPERATÖR' },
        { training_id: 3, title: 'MAR556 Montaj Talimatı v2', summary: 'Yeni tetik grubu montaj değişikliği.', training_date: '2025-01-05', target_group: 'MONTAJ EKİBİ' },
    ];

    const hasSigned = (trainingId) => {
        return data.training_signatures.some(s => s.training_id === trainingId && s.user_id === user.user_id);
    };

    // Get signature count for a training
    const getSignatureCount = (trainingId) => {
        return data.training_signatures.filter(s => s.training_id === trainingId).length;
    };

    // Get total active users
    const totalUsers = data.users?.filter(u => u.is_active).length || 1;

    const handleSign = (training) => {
        if (!confirm(`"${training.title}" eğitimini okudum, anladım ve kabul ediyorum.`)) return;
        signTraining(training.training_id, user.user_id);
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
                <FileText className="h-6 w-6 text-purple-400" />
                Eğitim ve Talimatlar
                <span className="text-sm font-normal text-slate-500 ml-2">İmza & Katılım</span>
            </h1>

            <div className="grid gap-4">
                {availableTrainings.map(training => {
                    const signed = hasSigned(training.training_id);
                    const signedCount = getSignatureCount(training.training_id);
                    const allSigned = signedCount >= totalUsers;
                    
                    return (
                        <div key={training.training_id} className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex justify-between items-center group hover:border-purple-500 transition">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-xl font-bold text-white">{training.title}</h3>
                                    {training.target_group && (
                                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30">
                                            {training.target_group}
                                        </span>
                                    )}
                                </div>
                                <p className="text-slate-400 mb-2">{training.summary}</p>
                                <div className="flex items-center gap-4 text-xs text-slate-500">
                                    <span>Yayın Tarihi: {training.training_date}</span>
                                    {/* Signature Counter */}
                                    <span className={clsx("flex items-center gap-1 px-2 py-0.5 rounded", {
                                        'bg-green-500/20 text-green-400': allSigned,
                                        'bg-yellow-500/20 text-yellow-400': signedCount > 0 && !allSigned,
                                        'bg-slate-700 text-slate-400': signedCount === 0
                                    })}>
                                        <Users className="h-3 w-3" />
                                        {signedCount} / {totalUsers}
                                    </span>
                                </div>
                            </div>

                            <div className="ml-4">
                                {signed ? (
                                    <div className="flex items-center gap-2 text-green-400 font-bold bg-green-900/20 px-4 py-2 rounded-lg border border-green-900/50">
                                        <Check className="h-5 w-5" /> İmzalandı
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => handleSign(training)}
                                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-lg font-medium transition shadow-lg shadow-purple-900/20"
                                    >
                                        <PenTool className="h-4 w-4" /> İmzala
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TrainingList;
