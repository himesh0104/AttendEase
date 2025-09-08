import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Mail, User, KeyRound, Loader2, GraduationCap, Users, CheckCircle2, XCircle, Sparkles, Eye, EyeOff } from "lucide-react"; // Added Eye and EyeOff imports
import { authService } from "../services/api";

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

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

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

    if (!selectedRole) {
      newErrors.role = "Please select a role (Student, Faculty, or Admin)";
    }

    if (selectedRole === 'FACULTY') {
      if (!formData.facultyId) {
        newErrors.facultyId = "Faculty ID is required for faculty";
      }
    }

    setErrors(newErrors);
    
    // Log validation errors for debugging
    if (Object.keys(newErrors).length > 0) {
      console.log('Form validation errors:', newErrors);
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrors({});
    
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Prepare user data based on selected role
      const userData = {
        name: formData.fullName,
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: selectedRole
      };

      if (selectedRole === 'FACULTY') {
        userData.facultyId = formData.facultyId;
      }

      console.log('Submitting signup form:', userData);

      // Call the signup API
      const response = await authService.signup(userData);
      console.log('Signup response:', response);

      if (response.success) {
        setSuccessMessage("Account created successfully! Please login with your credentials.");
        
        // Clear form data
        setFormData({
          fullName: "",
          email: "",
          password: "",
          confirmPassword: "",
          facultyId: ""
        });
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setErrors(prev => ({
          ...prev,
          submit: response.message || 'Signup failed. Please try again.'
        }));
      }
    } catch (error) {
      console.error("Signup error:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      setErrors(prev => ({
        ...prev,
        submit: error.response?.data?.message || error.message || 'Network error. Please check your connection and try again.'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <Sparkles className="h-10 w-10 text-white drop-shadow-lg animate-bounce mb-4" aria-label="AttendEase Logo" />
      <div className="w-full max-w-xl space-y-8">
        <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-sm space-y-6 shadow-xl border border-white/10">
          <div className="flex flex-col space-y-6">
            <button
              onClick={() => navigate(-1)}
              className="text-white/80 hover:text-white transition-colors duration-200 flex items-center gap-2 group w-fit"
            >
              <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-200" />
              <span>Back</span>
            </button>

            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold text-white">Create Account</h1>
              <p className="text-purple-200/80">
                Join AttendEase to get started
              </p>
            </div>
          </div>

          {successMessage && (
            <div className="bg-green-500/20 border border-green-500/30 text-green-300 p-4 rounded-lg flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
              <p>{successMessage}</p>
            </div>
          )}

          {errors.submit && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-300 p-4 rounded-lg flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-400" />
              <p>{errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name */}
            <div className="relative group">
              <Input
                type="text"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="w-full pl-12 pr-4 py-3 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400 focus:ring-purple-400 transition-all duration-200"
              />
              <User  className="absolute left-4 top-3.5 h-5 w-5 text-white/50 group-focus-within:text-purple-400 transition-colors duration-200" />
              {errors.fullName && (
                <p className="text-red-400 text-sm mt-1">{errors.fullName}</p>
              )}
            </div>

            {/* Email */}
            <div className="relative group">
              <Input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full pl-12 pr-4 py-3 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400 focus:ring-purple-400 transition-all duration-200"
              />
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-white/50 group-focus-within:text-purple-400 transition-colors duration-200" />
              {errors.email && (
                <p className="text-red-400 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="relative group">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full pl-12 pr-12 py-3 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400 focus:ring-purple-400 transition-all duration-200"
              />
              <KeyRound className="absolute left-4 top-3.5 h-5 w-5 text-white/50 group-focus-within:text-purple-400 transition-colors duration-200" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3.5 text-white/50 hover:text-white/80 transition-colors duration-200"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="relative group">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="w-full pl-12 pr-12 py-3 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400 focus:ring-purple-400 transition-all duration-200"
              />
              <KeyRound className="absolute left-4 top-3.5 h-5 w-5 text-white/50 group-focus-within:text-purple-400 transition-colors duration-200" />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-3.5 text-white/50 hover:text-white/80 transition-colors duration-200"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
              {errors.confirmPassword && (
                <p className="text-red-400 text-sm mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div className="space-y-4">
              <label className="text-white text-sm">Select Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedRole('STUDENT')}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 group
            ${
              selectedRole === 'STUDENT'
                ? "border-purple-400 bg-purple-400/20"
                : "border-white/20 hover:border-purple-400/50 bg-white/5"
            }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg transition-colors duration-300
              ${
                selectedRole === 'STUDENT'
                  ? "bg-purple-400/20"
                  : "bg-white/10 group-hover:bg-purple-400/10"
              }`}
                    >
                      <GraduationCap
                        className={`h-6 w-6 transition-colors duration-300
                ${
                  selectedRole === 'STUDENT'
                    ? "text-purple-400"
                    : "text-white/50 group-hover:text-purple-400/80"
                }`}
                      />
                    </div>
                    <div className="text-left">
                      <p
                        className={`font-medium transition-colors duration-300
                ${
                  selectedRole === 'STUDENT'
                    ? "text-purple-400"
                    : "text-white group-hover:text-purple-400/80"
                }`}
                      >
                        Student
                      </p>
                      <p className="text-sm text-white/50">Join as a student</p>
                    </div>
                  </div>
                  <div
                    className={`absolute -top-2 -right-2 p-1.5 rounded-full transition-all duration-300
            ${
              selectedRole === 'STUDENT' ? "bg-purple-400" : "bg-transparent"
            }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full transition-all duration-300
              ${selectedRole === 'STUDENT' ? "bg-white" : ""}`}
                    />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRole('FACULTY')}
                  className={`relative p-4 rounded-xl border-2 transition-all duration-300 group
            ${
              selectedRole === 'FACULTY'
                ? "border-purple-400 bg-purple-400/20"
                : "border-white/20 hover:border-purple-400/50 bg-white/5"
            }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg transition-colors duration-300
              ${
                selectedRole === 'FACULTY'
                  ? "bg-purple-400/20"
                  : "bg-white/10 group-hover:bg-purple-400/10"
              }`}
                    >
                      <Users
                        className={`h-6 w-6 transition-colors duration-300
                ${
                  selectedRole === 'FACULTY'
                    ? "text-purple-400"
                    : "text-white/50 group-hover:text-purple-400/80"
                }`}
                      />
                    </div>
                    <div className="text-left">
                      <p
                        className={`font-medium transition-colors duration-300
                ${
                  selectedRole === 'FACULTY'
                    ? "text-purple-400"
                    : "text-white group-hover:text-purple-400/80"
                }`}
                      >
                        Faculty
                      </p>
                      <p className="text-sm text-white/50">Join as faculty</p>
                    </div>
                  </div>
                  <div
                    className={`absolute -top-2 -right-2 p-1.5 rounded-full transition-all duration-300
            ${
              selectedRole === 'FACULTY' ? "bg-purple-400" : "bg-transparent"
            }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full transition-all duration-300
              ${selectedRole === 'FACULTY' ? "bg-white" : ""}`}
                    />
                  </div>
                </button>
              </div>
            </div>

            {/* Faculty ID (Faculty only) */}
            {selectedRole === 'FACULTY' && (
              <div className="space-y-4">
                <label className="text-white text-sm">Faculty ID</label>
                <Input
                  type="text"
                  placeholder="Enter your faculty ID"
                  value={formData.facultyId}
                  onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
                  className="w-full bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400 focus:ring-purple-400"
                />
                {errors.facultyId && (
                  <p className="text-red-400 text-sm mt-1">{errors.facultyId}</p>
                )}
              </div>
            )}

            <Button 
              type="submit" 
              disabled={isLoading} 
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
