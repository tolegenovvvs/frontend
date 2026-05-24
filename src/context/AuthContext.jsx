import PropTypes from 'prop-types';
import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

function getLoyaltyLevel(points = 0) {
  if (points >= 500) return 'Gold';
  if (points >= 200) return 'Silver';
  return 'Bronze';
}

export function AuthProvider({ children }) {
  const [user, setUser, clearStoredUser] = useLocalStorage('eventify-user', null);
  const { showToast } = useToast();

  function login(credentials) {
    const nextUser = {
      name: credentials.name.trim(),
      email: credentials.email.trim(),
      role: credentials.role || 'buyer',
      loyaltyPoints: user?.email === credentials.email.trim() ? (user.loyaltyPoints || 0) : 0
    };

    setUser(nextUser);
    showToast(`${nextUser.role === 'admin' ? 'Admin' : 'Buyer'} login successful`);
    return nextUser;
  }

  function logout() {
    clearStoredUser();
    showToast('Logged out successfully');
  }

  function addLoyaltyPoints(points) {
    const safePoints = Number(points) || 0;
    if (!user || safePoints <= 0) return;

    setUser((currentUser) => {
      if (!currentUser) return currentUser;
      return {
        ...currentUser,
        loyaltyPoints: (currentUser.loyaltyPoints || 0) + safePoints
      };
    });
    showToast(`+${safePoints} loyalty points earned`);
  }

  const loyaltyPoints = user?.loyaltyPoints || 0;
  const loyaltyLevel = getLoyaltyLevel(loyaltyPoints);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    loyaltyPoints,
    loyaltyLevel,
    addLoyaltyPoints,
    login,
    logout
  }), [loyaltyLevel, loyaltyPoints, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
