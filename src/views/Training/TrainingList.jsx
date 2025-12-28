import { useData } from '../../context/DataContext';
import { useAuth } from '../../hooks/useAuth';
import { FileText, Check, PenTool } from 'lucide-react';

const TrainingList = () => {
    const { data, signTraining } = useData();
    const { user } = useAuth();

    // Default Trainings (since we might start empty)
    const availableTrainings = data.trainings.length > 0 ? data.trainings : [
        { training_id: 1, title: 'İş Güvenliği Temel Eğitimi', summary: 'Atölye kuralları ve KKD kullanımı.', training_date: '2025-01-01' },
        { training_id: 2, title: '5S Standartları', summary: 'Düzen, Temizlik ve Disiplin kuralları.', training_date: '2025-01-02' },
        { training_id: 3, title: 'MAR556 Montaj Talimatı v2', summary: 'Yeni tetik grubu montaj değişikliği.', training_date: '2025-01-05' },
    ];

    const hasSigned = (trainingId) => {
        return data.training_signatures.some(s => s.training_id === trainingId && s.user_id === user.user_id);
    };

    const handleSign = (training) => {
        if (!confirm(`"${training.title}" eğitimini okudum, anladım ve kabul ediyorum.`)) return;
        signTraining(training.training_id, user.user_id);
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
                <FileText className="h-6 w-6 text-purple-400" />
                Eğitim ve Talimatlar
            </h1>

            <div className="grid gap-4">
                {availableTrainings.map(training => {
                    const signed = hasSigned(training.training_id);
                    return (
                        <div key={training.training_id} className="bg-slate-800 p-6 rounded-lg border border-slate-700 flex justify-between items-center group hover:border-purple-500 transition">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">{training.title}</h3>
                                <p className="text-slate-400 mb-2">{training.summary}</p>
                                <div className="text-xs text-slate-500">Yayın Tarihi: {training.training_date}</div>
                            </div>

                            <div>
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
