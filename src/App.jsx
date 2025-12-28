import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { AuthProvider, useAuth } from './hooks/useAuth';

// Placeholder Pages
const Login = () => {
    const { login } = useAuth();
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const result = login(formData.username, formData.password);
        if (!result.success) setError(result.message);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-96">
                <h1 className="text-2xl font-bold mb-6 text-center text-blue-500">MAR556 MES</h1>
                {error && <div className="bg-red-500/20 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Kullanıcı Adı</label>
                        <input 
                            type="text" 
                            className="w-full bg-gray-700 border border-gray-600 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.username}
                            onChange={e => setFormData({...formData, username: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Şifre</label>
                        <input 
                            type="password" 
                            className="w-full bg-gray-700 border border-gray-600 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.password}
                            onChange={e => setFormData({...formData, password: e.target.value})}
                        />
                    </div>
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded font-medium transition">
                        Giriş Yap
                    </button>
                    <div className="text-center text-xs text-gray-500 mt-4">
                        Varsayılan: admin / admin123
                    </div>
                </form>
            </div>
        </div>
    );
};

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    if (!user) return <Navigate to="/login" />;

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
                <div className="p-6 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-blue-400">MAR556 MES</h2>
                    <p className="text-xs text-gray-500 mt-1">v1.0.0 (React)</p>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <a href="/" className="block p-3 rounded hover:bg-gray-700 transition">📊 Dashboard</a>
                    <a href="/orders" className="block p-3 rounded hover:bg-gray-700 transition">📋 İş Emirleri</a>
                    <a href="/kits" className="block p-3 rounded hover:bg-gray-700 transition">📦 Kitler</a>
                    <a href="/ncr" className="block p-3 rounded hover:bg-gray-700 transition">⚠️ NCR/HOLD</a>
                    <a href="/cells" className="block p-3 rounded hover:bg-gray-700 transition">🏭 Hücreler</a>
                    <a href="/training" className="block p-3 rounded hover:bg-gray-700 transition">📚 Eğitimler</a>
                    <a href="/sqdc" className="block p-3 rounded hover:bg-gray-700 transition">📊 SQDC</a>
                </nav>
                <div className="p-4 border-t border-gray-700">
                    <div className="text-sm font-medium">{user.full_name}</div>
                    <div className="text-xs text-gray-500 mb-2">{user.role_name}</div>
                    <button onClick={logout} className="text-xs text-red-400 hover:text-red-300">Oturumu Kapat</button>
                </div>
            </aside>
            
            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                 <Outlet />
            </main>
        </div>
    );
};

const Dashboard = () => {
    return <div className="p-8"><h1 className="text-3xl font-bold mb-4">Dashboard</h1><p>Hoşgeldiniz.</p></div>
};

// Main App Component
import { useState } from 'react';
import OrderList from './views/Orders/OrderList';
import OrderDetail from './views/Orders/OrderDetail';
import CellList from './views/Cells/CellList';
import KitList from './views/Kits/KitList';
import NCRList from './views/NCR/NCRList';
import TrainingList from './views/Training/TrainingList';
import SQDCBoard from './views/SQDC/SQDCBoard';

function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<LoginWrapper />} />
            <Route element={<DashboardLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/orders" element={<OrderList />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route path="/cells" element={<CellList />} />
                <Route path="/kits" element={<KitList />} />
                <Route path="/ncr" element={<NCRList />} />
                <Route path="/training" element={<TrainingList />} />
                <Route path="/sqdc" element={<SQDCBoard />} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Router>
      </AuthProvider>
    </DataProvider>
  );
}

// Wrapper to redirect if already logged in
const LoginWrapper = () => {
    const { user } = useAuth();
    return user ? <Navigate to="/" /> : <Login />;
};

export default App;
