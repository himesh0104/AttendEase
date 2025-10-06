import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Home, RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';

const NotFound = () => {
  const navigate = useNavigate();

  const handleRefresh = useCallback(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }
    // Redirect based on role
    if (role === 'STUDENT') navigate('/student', { replace: true });
    else if (role === 'FACULTY') navigate('/faculty', { replace: true });
    else if (role === 'ADMIN') navigate('/admin', { replace: true });
    else navigate('/login', { replace: true });
  }, [navigate]);

  const goHome = useCallback(() => navigate('/', { replace: true }), [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <Sparkles className="h-10 w-10 text-white drop-shadow-lg animate-bounce mb-4" aria-label="AttendEase Logo" />
      <div className="text-center space-y-8 p-8 bg-white/10 backdrop-blur-sm rounded-xl max-w-lg">
        <div className="flex justify-center">
          <AlertCircle className="h-24 w-24 text-purple-400" />
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-white">404 - Page Not Found</h1>
          <p className="text-lg text-purple-200">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Button onClick={goHome} className="bg-purple-500 hover:bg-purple-600 text-white">
            <Home className="h-5 w-5 mr-2" />
            Return Home
          </Button>
          <Button onClick={handleRefresh} variant="outline" className="border-white/30 text-white hover:bg-white/10">
            <RefreshCw className="h-5 w-5 mr-2" />
            Refresh & Redirect
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;