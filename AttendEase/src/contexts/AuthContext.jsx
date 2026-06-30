import { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, healthService } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser ] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Warm up backend (mitigate Render cold start) before auth check
      try {
        await healthService.ping();
      } catch (e) {
        // Non-blocking: proceed even if warm-up fails
        console.warn('Health warm-up failed (non-blocking):', e?.message || e);
      }
      if (!cancelled) {
        await checkAuth();
      }
    })();
    
    const handleUnauthorized = () => {
      localStorage.removeItem('token');
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    
    return () => { 
      cancelled = true; 
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      
      const response = await authService.getCurrentUser ();
      if (response.success) {
        setUser (response.data);
      } else {
        localStorage.removeItem('token');
        setUser (null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('token');
      setUser (null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await authService.login(email, password);
      console.log('Login response:', response);
      
      if (response.success) {
        const token = response.data?.token || response.token;
        const userData = response.data?.user || response.data;
        
        // Store token
        localStorage.setItem('token', token);
        
        // Store user data
        setUser(userData);
        
        // Extract role from token
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        const role = tokenPayload.role.toLowerCase();
        console.log('Navigating to:', `/${role}-dashboard`);
        navigate(`/${role}-dashboard`);
        
        toast.success('Login successful!');
      } else {
        setError(response.message);
        toast.error(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message);
      toast.error(error.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await authService.signup(userData);
      
      if (response.success) {
        localStorage.setItem('token', response.data.token);
        setUser (response.data.user);
        
        // Navigate based on role
        const role = response.data.user.role.toLowerCase();
        navigate(`/${role}`);
        
        toast.success('Signup successful!');
      } else {
        setError(response.message);
        toast.error(response.message || 'Signup failed');
      }
    } catch (error) {
      console.error('Signup error:', error);
      setError(error.message);
      toast.error(error.message || 'An error occurred during signup');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('token');
      setUser (null);
      navigate('/login');
      toast.success('Logged out successfully');
    }
  };

  const value = {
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