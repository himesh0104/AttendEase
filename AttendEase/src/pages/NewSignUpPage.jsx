import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, User, KeyRound, Loader2, GraduationCap, Users, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { authService } from "../services/api";
import { Label } from "@/components/ui/label";

export default function NewSignUpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    facultyId: ""
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedRole, setSelectedRole] = useState('STUDENT');

  useEffect(() => {
    const roleFromUrl = searchParams.get('role')?.toUpperCase();
    if (roleFromUrl && ['STUDENT', 'FACULTY'].includes(roleFromUrl)) {
      setSelectedRole(roleFromUrl);
    }
  }, [searchParams]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!selectedRole) newErrors.role = "Please select a role";
    if (selectedRole === 'FACULTY' && !formData.facultyId) {
      newErrors.facultyId = "Faculty ID is required for faculty";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrors({});
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const userData = {
        name: formData.fullName,
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: selectedRole
      };
      if (selectedRole === 'FACULTY') userData.facultyId = formData.facultyId;

      const response = await authService.signup(userData);
      if (response.success) {
        setSuccessMessage("Account created successfully! Please login with your credentials.");
        setFormData({ fullName: "", email: "", password: "", confirmPassword: "", facultyId: "" });
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setErrors(prev => ({ ...prev, submit: response.message || 'Signup failed. Please try again.' }));
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        submit: error.response?.data?.message || error.message || 'Network error. Please try again.'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-ae-bg-base text-ae-text-primary">
      {/* Left split - Branding / Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-ae-bg-surface flex-col justify-between p-12 border-r border-ae-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-black rounded-lg" />
          <span className="text-xl font-semibold tracking-tight">AttendEase</span>
        </div>
        <div className="max-w-md">
          <h1 className="text-4xl font-semibold tracking-tight mb-4">
            Join AttendEase today.
          </h1>
          <p className="text-gray-500 text-lg">
            Create an account to track your academic progress, manage your classes, and streamline attendance effortlessly.
          </p>
        </div>
        <div className="text-sm text-gray-500">
          © {new Date().getFullYear()} AttendEase. All rights reserved.
        </div>
      </div>

      {/* Right split - Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-500 hover:text-black transition-colors duration-200 flex items-center gap-2 w-fit mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm font-medium">Back to login</span>
          </button>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-semibold tracking-tight">Create an account</h2>
            <p className="text-sm text-gray-500">Enter your details below to get started</p>
          </div>

          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <p className="text-sm font-medium">{successMessage}</p>
            </div>
          )}

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-500" />
              <p className="text-sm font-medium">{errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <button
                type="button"
                onClick={() => setSelectedRole('STUDENT')}
                className={`p-4 rounded-xl border transition-all text-left flex flex-col gap-2
                  ${selectedRole === 'STUDENT' ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <GraduationCap className="h-5 w-5" />
                <div>
                  <div className="font-medium">Student</div>
                  <div className="text-xs text-gray-500">Join as a student</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('FACULTY')}
                className={`p-4 rounded-xl border transition-all text-left flex flex-col gap-2
                  ${selectedRole === 'FACULTY' ? 'border-black bg-gray-50 ring-1 ring-black' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <Users className="h-5 w-5" />
                <div>
                  <div className="font-medium">Faculty</div>
                  <div className="text-xs text-gray-500">Join as faculty</div>
                </div>
              </button>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Full Name</Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="pl-10 bg-ae-bg-base border-ae-border"
                />
                <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Email Address</Label>
              <div className="relative">
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 bg-ae-bg-base border-ae-border"
                />
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
            </div>

            {selectedRole === 'FACULTY' && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Faculty ID</Label>
                <Input
                  type="text"
                  placeholder="Enter your faculty ID"
                  value={formData.facultyId}
                  onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                  className="bg-ae-bg-base border-ae-border"
                />
                {errors.facultyId && <p className="text-red-500 text-xs">{errors.facultyId}</p>}
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10 pr-10 bg-ae-bg-base border-ae-border"
                />
                <KeyRound className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Confirm Password</Label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="pl-10 pr-10 bg-ae-bg-base border-ae-border"
                />
                <KeyRound className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs">{errors.confirmPassword}</p>}
            </div>

            <Button 
              type="submit" 
              disabled={isLoading} 
              className="w-full bg-black text-white hover:bg-gray-800 h-10 mt-2"
            >
              {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
