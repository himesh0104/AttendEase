import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import { Loader2, Mail, Lock, Sparkles } from 'lucide-react';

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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <Sparkles className="h-10 w-10 text-white drop-shadow-lg animate-bounce mb-4" aria-label="AttendEase Logo" />
      <div className="w-full max-w-md space-y-8">
        {/* Logo and Title */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-indigo-400 mb-2">AttendEase</h1>
          <p className="text-gray-300">Streamline your attendance management</p>
        </div>

        <Card className="glass-card bg-white/10 backdrop-blur-sm border-white/10">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center text-white">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-center text-gray-400">
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs 
              defaultValue={selectedRole} 
              onValueChange={setSelectedRole}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-3 mb-8 bg-[--popover] rounded-xl p-1">
                <TabsTrigger 
                  value="student" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white text-gray-300 rounded-lg transition-all duration-200 tab-hover"
                >
                  Student
                </TabsTrigger>
                <TabsTrigger 
                  value="faculty" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white text-gray-300 rounded-lg transition-all duration-200 tab-hover"
                >
                  Faculty
                </TabsTrigger>
                <TabsTrigger 
                  value="admin" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white text-gray-300 rounded-lg transition-all duration-200 tab-hover"
                >
                  Admin
                </TabsTrigger>
              </TabsList>

              <TabsContent value="student">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-300">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit"
                    className="w-full bg-[--primary] hover:bg-[--primary]/90 text-white h-11 button-hover click-animation"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign in'
                    )}
                  </Button>
                  <Link
                    to="/create-account" 
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-2 rounded-md hover:from-purple-700 hover:to-indigo-800 transition-all duration-200 mt-2 flex items-center justify-center button-hover click-animation"
                  >
                    <span>Create New Account</span>
                  </Link>
                </form>
              </TabsContent>

              <TabsContent value="faculty">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-300">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit"
                    className="w-full bg-[--primary] hover:bg-[--primary]/90 text-white h-11 button-hover click-animation"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign in'
                    )}
                  </Button>
                  <Link
                    to="/create-account" 
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-2 rounded-md hover:from-purple-700 hover:to-indigo-800 transition-all duration-200 mt-2 flex items-center justify-center button-hover click-animation"
                  >
                    <span>Create New Account</span>
                  </Link>
                </form>
              </TabsContent>

              <TabsContent value="admin">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-300">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-500" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 bg-[--input] text-white border-[--border] focus:ring-[--ring] focus:border-[--ring] input-focus"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit"
                    className="w-full bg-[--primary] hover:bg-[--primary]/90 text-white h-11 button-hover click-animation"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign in'
                    )}
                  </Button>
                  <Link
                    to="/create-account" 
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-700 text-white py-2 rounded-md hover:from-purple-700 hover:to-indigo-800 transition-all duration-200 mt-2 flex items-center justify-center button-hover click-animation"
                  >
                    <span>Create New Account</span>
                  </Link>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          © 2023 AttendEase. All rights reserved.
        </div>
      </div>
    </div>
  );
}
