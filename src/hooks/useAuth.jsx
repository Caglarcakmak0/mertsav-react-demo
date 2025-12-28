import { createContext, useContext, useState } from 'react';
import { useData } from '../context/DataContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { data } = useData();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('mes_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (username, password) => {
    const foundUser = data.users.find(
      u => u.username === username && u.password === password && u.is_active
    );

    if (foundUser) {
        // Find role details
        const role = data.roles.find(r => r.role_code === foundUser.role_code);
        const sessionUser = { ...foundUser, role_name: role?.role_name || '' };
        
        setUser(sessionUser);
        localStorage.setItem('mes_user', JSON.stringify(sessionUser));
        return { success: true };
    }
    return { success: false, message: 'Kullanıcı adı veya şifre hatalı' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mes_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
