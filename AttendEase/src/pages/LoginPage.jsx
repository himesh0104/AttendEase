import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import { Loader2, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('student');
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      const role = user.role.toLowerCase();
      navigate(`/${role}-dashboard`);
    }

    const params = new URLSearchParams(location.search);
    const role = params.get('role');
    if (role) {
      setSelectedRole(role.toLowerCase());
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-ae-bg-base text-ae-text-primary">
      {/* Left split - Branding / Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-ae-bg-surface flex-col justify-between p-12 border-r border-ae-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-black rounded-lg" />
          <span className="text-xl font-semibold tracking-tight text-ae-text-primary">AttendEase</span>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-semibold tracking-tight mb-4">
            Streamline your attendance.
          </h1>
          <p className="text-gray-500 text-lg">
            Manage your classes, track attendance, and stay updated with your academic journey in one secure platform.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          © {new Date().getFullYear()} AttendEase. All rights reserved.
        </div>
      </div>

      {/* Right split - Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="h-8 w-8 bg-black rounded-lg" />
            <span className="text-xl font-semibold tracking-tight">AttendEase</span>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-semibold tracking-tight">Sign in to your account</h2>
            <p className="text-sm text-gray-500">Enter your credentials below to continue</p>
          </div>

          <Tabs 
            defaultValue={selectedRole} 
            onValueChange={setSelectedRole}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-ae-bg-surface rounded-lg p-1 border border-ae-border">
              <TabsTrigger value="student" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm">Student</TabsTrigger>
              <TabsTrigger value="faculty" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm">Faculty</TabsTrigger>
              <TabsTrigger value="admin" className="rounded-md data-[state=active]:bg-white data-[state=active]:text-black data-[state=active]:shadow-sm">Admin</TabsTrigger>
            </TabsList>

            <TabsContent value={selectedRole} className="space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 bg-ae-bg-base border-ae-border"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                    <a href="#" className="text-sm text-gray-500 hover:text-black">Forgot password?</a>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 bg-ae-bg-base border-ae-border"
                    required
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-10 bg-black text-white hover:bg-gray-800"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Sign In'}
                </Button>
                <div className="text-center text-sm mt-4">
                  <span className="text-gray-500">Don't have an account? </span>
                  <Link to="/create-account" className="font-medium hover:underline">
                    Create one
                  </Link>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
