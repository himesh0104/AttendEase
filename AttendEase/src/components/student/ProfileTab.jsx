import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {Bell, Shield, Palette, Save, GraduationCap} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStudent } from '@/contexts/StudentContext';

export const SettingsTab = () => {
  const { user, logout } = useAuth();
  const { profile, courses, updateProfile } = useStudent();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    department: profile?.department || '',
    phone: profile?.phoneNumber || '',
    address: profile?.address || '',
    bio: profile?.bio || '',
    rollNumber: profile?.rollNumber || '',
    enrollmentNumber: profile?.enrollmentNumber || '',
    program: profile?.program || '',
    specialization: profile?.specialization || '',
    semester: profile?.semester || '',
    section: profile?.section || '',
    batch: profile?.batch || '',
    admissionYear: profile?.admissionYear || ''
  });

  const [settings, setSettings] = useState({
    emailNotifications: true,
    attendanceAlerts: true,
    classReminders: true,
    announcementNotifications: true,
    darkMode: true,
    language: 'en',
    timezone: 'Asia/Kolkata',
    autoLogout: 30
  });

  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  // Update profile data when profile changes
  useEffect(() => {
    if (profile) {
      setProfileData({
        name: profile.name || '',
        email: profile.email || '',
        department: profile.department || '',
        phone: profile.phoneNumber || '',
        address: profile.address || '',
        bio: profile.bio || '',
        rollNumber: profile.rollNumber || '',
        enrollmentNumber: profile.enrollmentNumber || '',
        program: profile.program || '',
        specialization: profile.specialization || '',
        semester: profile.semester || '',
        section: profile.section || '',
        batch: profile.batch || '',
        admissionYear: profile.admissionYear || ''
      });
    }
  }, [profile]);

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handlePasswordChange = (field, value) => {
    setPassword(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await updateProfile({
        name: profileData.name,
        email: profileData.email,
        phoneNumber: profileData.phone,
        address: profileData.address,
        bio: profileData.bio,
        rollNumber: profileData.rollNumber,
        enrollmentNumber: profileData.enrollmentNumber,
        program: profileData.program,
        specialization: profileData.specialization,
        semester: profileData.semester ? parseInt(profileData.semester) : null,
        section: profileData.section,
        batch: profileData.batch,
        admissionYear: profileData.admissionYear ? parseInt(profileData.admissionYear) : null
      });
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (password.new !== password.confirm) {
      setError('New passwords do not match');
      return;
    }
    
    if (password.new.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // TODO: Implement password change API call
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      setSuccess('Password changed successfully!');
      setPassword({ current: '', new: '', confirm: '' });
    } catch (err) {
      setError('Failed to change password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      // TODO: Implement settings save API call
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      setSuccess('Settings saved successfully!');
    } catch (err) {
      setError('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Clear messages after 5 seconds
  useEffect(() => {
    if (success || error) {
      const timer = setTimeout(() => {
        setSuccess('');
        setError('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success, error]);

  return (
    <div className="space-y-6">
      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-500/20 border border-green-500/50 text-green-200 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}
      
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Profile Settings */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <User className="h-6 w-6 text-purple-400" />
            Profile Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-purple-200 font-medium">Full Name</Label>
              <Input 
                id="name" 
                value={profileData.name}
                onChange={(e) => handleProfileChange('name', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your full name" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="email" className="text-purple-200 font-medium">Email</Label>
              <Input 
                id="email" 
                type="email" 
                value={profileData.email}
                onChange={(e) => handleProfileChange('email', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your email" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="rollNumber" className="text-purple-200 font-medium">Roll Number</Label>
              <Input 
                id="rollNumber" 
                value={profileData.rollNumber}
                onChange={(e) => handleProfileChange('rollNumber', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your roll number" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="enrollmentNumber" className="text-purple-200 font-medium">Enrollment Number</Label>
              <Input 
                id="enrollmentNumber" 
                value={profileData.enrollmentNumber}
                onChange={(e) => handleProfileChange('enrollmentNumber', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your enrollment number" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="department" className="text-purple-200 font-medium">Department</Label>
              <Input 
                id="department" 
                value={profileData.department}
                onChange={(e) => handleProfileChange('department', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your department" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="program" className="text-purple-200 font-medium">Program</Label>
              <Input 
                id="program" 
                value={profileData.program}
                onChange={(e) => handleProfileChange('program', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your program" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="phone" className="text-purple-200 font-medium">Phone Number</Label>
              <Input 
                id="phone" 
                value={profileData.phone}
                onChange={(e) => handleProfileChange('phone', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your phone number" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="address" className="text-purple-200 font-medium">Address</Label>
              <Input 
                id="address" 
                value={profileData.address}
                onChange={(e) => handleProfileChange('address', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your address" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="semester" className="text-purple-200 font-medium">Semester</Label>
              <Input 
                id="semester" 
                type="number"
                value={profileData.semester}
                onChange={(e) => handleProfileChange('semester', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your semester" 
                min="1"
                max="8"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="section" className="text-purple-200 font-medium">Section</Label>
              <Input 
                id="section" 
                value={profileData.section}
                onChange={(e) => handleProfileChange('section', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your section" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="batch" className="text-purple-200 font-medium">Batch</Label>
              <Input 
                id="batch" 
                value={profileData.batch}
                onChange={(e) => handleProfileChange('batch', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter your batch" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="admissionYear" className="text-purple-200 font-medium">Admission Year</Label>
              <Input 
                id="admissionYear" 
                type="number"
                value={profileData.admissionYear}
                onChange={(e) => handleProfileChange('admissionYear', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter admission year" 
                min="2020"
                max="2030"
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="bio" className="text-purple-200 font-medium">Bio</Label>
              <Textarea 
                id="bio" 
                value={profileData.bio}
                onChange={(e) => handleProfileChange('bio', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20 h-20"
                placeholder="Tell us about yourself..." 
              />
            </div>
          </div>
          <Button 
            onClick={handleSaveProfile}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-200"
          >
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'Save Profile'}
          </Button>
        </CardContent>
      </Card>

      {/* Password Change */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="h-6 w-6 text-purple-400" />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="currentPassword" className="text-purple-200 font-medium">Current Password</Label>
              <div className="relative">
                <Input 
                  id="currentPassword" 
                  type={showPassword ? "text" : "password"}
                  value={password.current}
                  onChange={(e) => handlePasswordChange('current', e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20 pr-10"
                  placeholder="Enter current password" 
                />
                <button type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 text-purple-300 hover:text-white hover:bg-white/10 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            <div className="space-y-3">
              <Label htmlFor="newPassword" className="text-purple-200 font-medium">New Password</Label>
              <Input 
                id="newPassword" 
                type={showPassword ? "text" : "password"}
                value={password.new}
                onChange={(e) => handlePasswordChange('new', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Enter new password" 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="confirmPassword" className="text-purple-200 font-medium">Confirm New Password</Label>
              <Input 
                id="confirmPassword" 
                type={showPassword ? "text" : "password"}
                value={password.confirm}
                onChange={(e) => handlePasswordChange('confirm', e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20"
                placeholder="Confirm new password" 
              />
            </div>
          </div>
          <Button 
            onClick={handleChangePassword}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-200"
          >
            <Shield className="mr-2 h-4 w-4" />
            {loading ? 'Changing...' : 'Change Password'}
          </Button>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="h-6 w-6 text-purple-400" />
            Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div>
                <Label htmlFor="emailNotifications" className="text-purple-200 font-medium">Email Notifications</Label>
                <p className="text-sm text-purple-300">Receive notifications via email</p>
              </div>
              <Switch
                id="emailNotifications"
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div>
                <Label htmlFor="attendanceAlerts" className="text-purple-200 font-medium">Attendance Alerts</Label>
                <p className="text-sm text-purple-300">Get notified about your attendance status</p>
              </div>
              <Switch
                id="attendanceAlerts"
                checked={settings.attendanceAlerts}
                onCheckedChange={(checked) => handleSettingChange('attendanceAlerts', checked)}
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div>
                <Label htmlFor="classReminders" className="text-purple-200 font-medium">Class Reminders</Label>
                <p className="text-sm text-purple-300">Receive reminders for upcoming classes</p>
              </div>
              <Switch
                id="classReminders"
                checked={settings.classReminders}
                onCheckedChange={(checked) => handleSettingChange('classReminders', checked)}
              />
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div>
                <Label htmlFor="announcementNotifications" className="text-purple-200 font-medium">Announcement Notifications</Label>
                <p className="text-sm text-purple-300">Get notified about new announcements</p>
              </div>
              <Switch
                id="announcementNotifications"
                checked={settings.announcementNotifications}
                onCheckedChange={(checked) => handleSettingChange('announcementNotifications', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Palette className="h-6 w-6 text-purple-400" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label htmlFor="language" className="text-purple-200 font-medium">Language</Label>
              <Select 
                value={settings.language} 
                onValueChange={(value) => handleSettingChange('language', value)}
              >
                <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400 focus:ring-purple-400/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                  <SelectItem value="en" className="text-white hover:bg-purple-800">English</SelectItem>
                  <SelectItem value="hi" className="text-white hover:bg-purple-800">Hindi</SelectItem>
                  <SelectItem value="mr" className="text-white hover:bg-purple-800">Marathi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label htmlFor="timezone" className="text-purple-200 font-medium">Timezone</Label>
              <Select 
                value={settings.timezone} 
                onValueChange={(value) => handleSettingChange('timezone', value)}
              >
                <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400 focus:ring-purple-400/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                  <SelectItem value="Asia/Kolkata" className="text-white hover:bg-purple-800">India (IST)</SelectItem>
                  <SelectItem value="UTC" className="text-white hover:bg-purple-800">UTC</SelectItem>
                  <SelectItem value="America/New_York" className="text-white hover:bg-purple-800">Eastern Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label htmlFor="autoLogout" className="text-purple-200 font-medium">Auto Logout (minutes)</Label>
              <Select 
                value={settings.autoLogout.toString()} 
                onValueChange={(value) => handleSettingChange('autoLogout', parseInt(value))}
              >
                <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400 focus:ring-purple-400/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                  <SelectItem value="15" className="text-white hover:bg-purple-800">15 minutes</SelectItem>
                  <SelectItem value="30" className="text-white hover:bg-purple-800">30 minutes</SelectItem>
                  <SelectItem value="60" className="text-white hover:bg-purple-800">1 hour</SelectItem>
                  <SelectItem value="120" className="text-white hover:bg-purple-800">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button 
            onClick={handleSaveSettings}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-200"
          >
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'Save Settings'}
          </Button>
        </CardContent>
      </Card>

      {/* Account Stats */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
        <CardHeader className="border-b border-white/10">
          <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-purple-400" />
            Account Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-xl border border-purple-500/20">
              <div className="text-3xl font-bold text-white mb-2">{courses?.length || 0}</div>
              <div className="text-purple-200 font-medium">Enrolled Courses</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl border border-green-500/20">
              <div className="text-3xl font-bold text-white mb-2">
                {profile?.semester || 'N/A'}
              </div>
              <div className="text-green-200 font-medium">Current Semester</div>
            </div>
            <div className="text-center p-6 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl border border-blue-500/20">
              <div className="text-3xl font-bold text-white mb-2">
                {profile?.admissionYear || 'N/A'}
              </div>
              <div className="text-blue-200 font-medium">Admission Year</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsTab;
import { User } from 'lucide-react';
import { Eye } from 'lucide-react';
import { EyeOff } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Shield } from 'lucide-react';
import { BookOpen } from 'lucide-react';
import { Bell } from 'lucide-react';
import { Mail } from 'lucide-react';
import { Phone } from 'lucide-react';
import { MapPin } from 'lucide-react';
import { GraduationCap } from 'lucide-react'; 