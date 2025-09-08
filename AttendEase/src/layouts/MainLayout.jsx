import 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut } from 'lucide-react';

const MainLayout = () => {
  const { user } = useAuth();

  const logout = () => {
    // Add logout handler
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex flex-col">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-white">AttendEase</h1>
            </div>
            {user && (
              <div className="flex items-center space-x-4">
                <span className="text-white/80">
                  Welcome, {user.name}
                </span>
                <button
                  onClick={logout}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-5 py-2 rounded-lg shadow-md transition-all flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center py-8">
        <div className="w-full max-w-4xl glass-card p-8 rounded-2xl shadow-xl border border-white/10">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/10 backdrop-blur-sm border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-white/60">
            © {new Date().getFullYear()} AttendEase. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout; 