import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService } from '../services/db';
import { INITIAL_USER, INITIAL_ADMIN } from '../services/mockData';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role?: UserRole) => Promise<boolean>;
  signup: (userData: Partial<UserProfile>) => Promise<boolean>;
  logout: () => void;
  loginAsDemoUser: () => void;
  loginAsDemoAdmin: () => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updatePermissions: (permissions: Partial<UserProfile['permissions']>) => Promise<void>;
  updateDistressSettings: (settings: Partial<NonNullable<UserProfile['distressSettings']>>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('safesakhi_active_user');
      return stored ? JSON.parse(stored) : INITIAL_USER;
    } catch {
      return INITIAL_USER;
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('safesakhi_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('safesakhi_active_user');
    }
  }, [user]);

  const login = async (email: string, preferredRole: UserRole = 'user'): Promise<boolean> => {
    setIsLoading(true);
    try {
      const users = await dbService.getAllUsers();
      let matched = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!matched) {
        if (email.includes('admin')) {
          matched = INITIAL_ADMIN;
        } else {
          matched = {
            ...INITIAL_USER,
            email,
            name: email.split('@')[0],
            role: preferredRole,
          };
        }
      }
      setUser(matched);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Partial<UserProfile>): Promise<boolean> => {
    setIsLoading(true);
    try {
      const newUser: UserProfile = {
        id: `usr_${Date.now()}`,
        name: userData.name || 'Sakhi User',
        email: userData.email || 'user@safesakhi.org',
        phone: userData.phone || '+91 98000 00000',
        role: userData.role || 'user',
        bloodGroup: userData.bloodGroup || 'A+',
        medicalNotes: userData.medicalNotes || '',
        emergencyNote: userData.emergencyNote || '',
        language: userData.language || 'en',
        isPhoneVerified: true,
        avatarUrl: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80`,
        createdAt: new Date().toISOString(),
        permissions: {
          location: true,
          microphone: false,
          notifications: true,
          ...userData.permissions,
        },
      };

      const users = await dbService.getAllUsers();
      users.push(newUser);
      localStorage.setItem('safesakhi_users_v1', JSON.stringify(users));

      setUser(newUser);
      return true;
    } catch (err) {
      console.error('Signup error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
  };

  const loginAsDemoUser = () => {
    setUser(INITIAL_USER);
  };

  const loginAsDemoAdmin = () => {
    setUser(INITIAL_ADMIN);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = await dbService.updateProfile(user.id, updates);
    setUser(updated);
  };

  const updatePermissions = async (perms: Partial<UserProfile['permissions']>) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      permissions: {
        ...user.permissions,
        ...perms,
      },
    };
    await dbService.updateProfile(user.id, { permissions: updatedUser.permissions });
    setUser(updatedUser);
  };

  const updateDistressSettings = async (settings: Partial<NonNullable<UserProfile['distressSettings']>>) => {
    if (!user) return;
    const current = user.distressSettings || {
      keywordConfidenceThreshold: 65,
      audioAmplitudeThreshold: 60,
      motionSensitivity: 'balanced',
      enableAutoEscalation: true,
      escalationDelaySeconds: 15,
    };
    const updatedDistress = {
      ...current,
      ...settings,
    };
    const updatedUser = {
      ...user,
      distressSettings: updatedDistress,
    };
    await dbService.updateProfile(user.id, { distressSettings: updatedDistress });
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'user',
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
        loginAsDemoUser,
        loginAsDemoAdmin,
        updateProfile,
        updatePermissions,
        updateDistressSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
