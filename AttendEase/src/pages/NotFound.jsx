importfrom 'react';
import {} from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';

const NotFound = () => {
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

        <to="/">
          <Button className="bg-purple-500 hover:bg-purple-600 text-white">
            <Home className="h-5 w-5 mr-2" />
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
import { Link } from 'react-router-dom'; 