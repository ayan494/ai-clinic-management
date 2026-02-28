import React, { createContext, useContext, useState, useCallback } from 'react';
import { UserRole, SubscriptionPlan, Profile } from '@/types/clinic';

interface AuthContextType {
  currentUser: Profile | null;
  isAuthenticated: boolean;
  currentRole: UserRole | null;
  subscriptionPlan: SubscriptionPlan;
  login: (email: string, password?: string) => Promise<boolean>;
  register: (name: string, email: string, password?: string, role?: UserRole) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isPro: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
}

const initialDemoUsers: Profile[] = [
  {
    id: '1',
    email: 'admin@aiclinic.com',
    full_name: 'Dr. Admin User',
    role: 'admin',
    phone: '+1-555-0001',
    subscription_plan: 'pro',
    is_active: true,
    created_at: '2025-01-01',
  },
  {
    id: '2',
    email: 'sarah.mitchell@clinic.com',
    full_name: 'Dr. Sarah Mitchell',
    role: 'doctor',
    phone: '+1-555-0101',
    specialization: 'Cardiology',
    subscription_plan: 'pro',
    is_active: true,
    created_at: '2025-01-01',
  },
  {
    id: '3',
    email: 'reception@aiclinic.com',
    full_name: 'Jane Cooper',
    role: 'receptionist',
    phone: '+1-555-0050',
    subscription_plan: 'pro',
    is_active: true,
    created_at: '2025-01-01',
  },
  {
    id: '4',
    email: 'john.smith@email.com',
    full_name: 'John Smith',
    role: 'patient',
    phone: '+1-555-1001',
    subscription_plan: 'free',
    is_active: true,
    created_at: '2025-01-01',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<Profile[]>(initialDemoUsers);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const login = useCallback(async (email: string, _password?: string): Promise<boolean> => {
    const user = users.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
      setCurrentRole(user.role);
      setShowLoginModal(false);
      return true;
    }
    return false;
  }, [users]);

  const register = useCallback(async (name: string, email: string, _password?: string, role: UserRole = 'patient'): Promise<boolean> => {
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return false;
    }

    const newUser: Profile = {
      id: Math.random().toString(36).substr(2, 9),
      email: email,
      full_name: name,
      role: role,
      subscription_plan: role === 'patient' ? 'free' : 'pro',
      is_active: true,
      created_at: new Date().toISOString().split('T')[0],
    };

    setUsers(prev => [...prev, newUser]);
    return true;
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setCurrentRole(null);
  }, []);

  const switchRole = useCallback((role: UserRole) => {
    const user = users.find(u => u.role === role);
    if (user) {
      setCurrentUser(user);
      setCurrentRole(role);
    }
  }, [users]);

  const isPro = currentUser?.subscription_plan === 'pro';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        currentRole,
        subscriptionPlan: currentUser?.subscription_plan || 'free',
        login,
        register,
        logout,
        switchRole,
        isPro,
        showLoginModal,
        setShowLoginModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
