import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LogOut } from 'lucide-react';

const OperatorLayout = () => {
  const { user, logout } = useAuth();

  // Redirect to login if not authenticated
  if (!user) return <Navigate to="/login" />;

  // Redirect to main dashboard if not an operator
  if (user.role_code !== 'OPERATOR') return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Minimal Header */}
      <header className="bg-white shadow-sm fixed top-0 right-0 z-50">
        <div className="px-4 py-2 flex items-center gap-4">
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition"
          >
            <LogOut size={16} />
            Çıkış
          </button>
        </div>
      </header>

      {/* Main Content - Full Screen */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default OperatorLayout;
