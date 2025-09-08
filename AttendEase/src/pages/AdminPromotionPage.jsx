import React, { useState, useEffect } from 'react';
import { Shield, Users, Eye, EyeOff, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

const AdminPromotionPage = () => {
  const [eligibleUsers, setEligibleUsers] = useState([]);
  const [promotionHistory, setPromotionHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState('promote');

  useEffect(() => {
    fetchEligibleUsers();
    fetchPromotionHistory();
  }, []);

  const fetchEligibleUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin-promotion/eligible-users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEligibleUsers(data.users || []);
      } else {
        setMessage({ type: 'error', text: 'Failed to fetch eligible users' });
      }
    } catch (error) {
      console.error('Error fetching eligible users:', error);
      setMessage({ type: 'error', text: 'Error fetching eligible users' });
    } finally {
      setLoading(false);
    }
  };

  const fetchPromotionHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin-promotion/promotion-history', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPromotionHistory(data.promotions || []);
      }
    } catch (error) {
      console.error('Error fetching promotion history:', error);
    }
  };

  const handlePromoteUser = (user) => {
    setSelectedUser(user);
    setShowPasswordModal(true);
    setAdminPassword('');
    setMessage({ type: '', text: '' });
  };

  const confirmPromotion = async () => {
    if (!adminPassword.trim()) {
      setMessage({ type: 'error', text: 'Admin password is required' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin-promotion/promote-to-admin', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          userType: selectedUser.userType,
          adminPassword: adminPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: data.message });
        setShowPasswordModal(false);
        setSelectedUser(null);
        setAdminPassword('');
        // Refresh data
        fetchEligibleUsers();
        fetchPromotionHistory();
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to promote user' });
      }
    } catch (error) {
      console.error('Error promoting user:', error);
      setMessage({ type: 'error', text: 'Error promoting user to admin' });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Management</h1>
              <p className="text-gray-600">Securely manage admin privileges and promotions</p>
            </div>
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`p-4 rounded-lg mb-4 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              <div className="flex items-center gap-2">
                {message.type === 'success' ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
                {message.text}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('promote')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'promote'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="h-4 w-4 inline mr-2" />
              Promote Users
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Clock className="h-4 w-4 inline mr-2" />
              Promotion History
            </button>
          </div>
        </div>

        {/* Promote Users Tab */}
        {activeTab === 'promote' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Eligible Users for Admin Promotion</h2>
              <p className="text-gray-600 mt-1">Select users to promote to admin role. This action requires your admin password for security.</p>
            </div>

            <div className="p-6">
              {eligibleUsers.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No eligible users found for promotion</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {eligibleUsers.map((user) => (
                    <div key={user.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                              user.userType === 'STUDENT' ? 'bg-green-500' : 'bg-blue-500'
                            }`}>
                              {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{user.name}</h3>
                              <p className="text-gray-600">{user.email}</p>
                              <div className="flex items-center gap-4 mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  user.userType === 'STUDENT' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {user.userType}
                                </span>
                                {user.facultyId && (
                                  <span className="text-xs text-gray-500">Faculty ID: {user.facultyId}</span>
                                )}
                                <span className="text-xs text-gray-500">
                                  Joined: {formatDate(user.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handlePromoteUser(user)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                        >
                          Promote to Admin
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Promotion History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Promotion History</h2>
              <p className="text-gray-600 mt-1">Track of all admin promotions and activities</p>
            </div>

            <div className="p-6">
              {promotionHistory.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No promotion history available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {promotionHistory.map((activity) => (
                    <div key={activity.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <span className="font-semibold text-gray-900">User Promoted to Admin</span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p><strong>Promoted User:</strong> {activity.details.promoted_user_name} ({activity.details.promoted_user_email})</p>
                            <p><strong>Original Role:</strong> {activity.details.original_role}</p>
                            <p><strong>Promoted By:</strong> {activity.admin.name} ({activity.admin.email})</p>
                            <p><strong>Date:</strong> {formatDate(activity.timestamp)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Password Confirmation Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-6 w-6 text-red-600" />
                <h3 className="text-lg font-semibold text-gray-900">Confirm Admin Promotion</h3>
              </div>

              <div className="mb-4">
                <p className="text-gray-600 mb-2">
                  You are about to promote <strong>{selectedUser?.name}</strong> to admin role.
                </p>
                <p className="text-sm text-red-600">
                  This action will grant them full administrative access. Please enter your admin password to confirm.
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your admin password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPasswordModal(false);
                    setSelectedUser(null);
                    setAdminPassword('');
                    setMessage({ type: '', text: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPromotion}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Confirm Promotion
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPromotionPage;
