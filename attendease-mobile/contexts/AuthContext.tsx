import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/api';
import Toast from 'react-native-toast-message';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'FACULTY' | 'ADMIN';
  department?: string;
  studentId?: string;
  facultyId?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      
      const response = await authService.getCurrentUser();
      if (response.success) {
        setUser(response.data);
      } else {
        await AsyncStorage.removeItem('token');
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await AsyncStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.login(email, password);
      console.log('Login response:', response);
      
      if (response.success) {
        // Store token
        await AsyncStorage.setItem('token', response.token);
        
        // Store user data
        setUser(response.data);
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Login successful!',
        });
      } else {
        setError(response.message);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Login failed',
        });
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'An error occurred during login',
      });
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData: any) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.signup(userData);
      
      if (response.success) {
        await AsyncStorage.setItem('token', response.token); // Use response.token
        setUser(response.data); // Use response.data for user
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Signup successful!',
        });
      } else {
        setError(response.message);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Signup failed',
        });
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      setError(error.message);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'An error occurred during signup',
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      setUser(null);
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Logged out successfully',
      });
    } catch (error) {
      console.error('Logout error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Logout failed',
      });
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 