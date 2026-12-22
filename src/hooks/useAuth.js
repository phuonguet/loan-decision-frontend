import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom hook để consume AuthContext.
 * Phải được sử dụng bên trong AuthProvider, nếu không sẽ throw error.
 *
 * @returns {{ user, token, loading, isAuthenticated, login, logout, restoreSession }}
 */
const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default useAuth;
