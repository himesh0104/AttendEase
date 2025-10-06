import API_CONFIG from '@/config/api.config';
import { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '../components/ui/dialog';
import { Trash2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { User } from 'lucide-react';
import { Edit } from 'lucide-react';
import { Search } from 'lucide-react';

const roles = ['All', 'Student', 'Faculty', 'Admin'];
// Departments will be fetched from backend

const UserManagement = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState({ id: null, name: '', email: '', password: '', role: 'Student' });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileInputRef = useRef();


  // Fetch users from backend
  const fetchUsers = async (params = {}) => {
    setLoading(true);
    try {
      let url = `${API_CONFIG.BASE_URL}/admin/users`;
      const query = [];
      if (params.q) query.push(`q=${encodeURIComponent(params.q)}`);
      if (params.role && params.role !== 'All') query.push(`role=${params.role.toUpperCase()}`);

      if (query.length) url = `${API_CONFIG.BASE_URL}/admin/users/search?${query.join('&')}`;
      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setUsers(data);
      } else if (Array.isArray(data.data)) {
        setUsers(data.data);
      } else {
        setUsers([]);
      }
    } catch (e) {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers({
      q: search,
      role: roleFilter,
    });
  }, [search, roleFilter]);

  const filteredUsers = users;

  const openAddModal = () => {
    setIsEdit(false);
    setForm({ id: null, name: '', email: '', password: '', role: 'Student' });
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEdit(true);
    setForm({ ...user, password: '' });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Validation helper
  const validateForm = () => {
    const errors = {};
    if (!form.name) errors.name = 'Name is required';
    if (!form.email) errors.email = 'Email is required';
    if (!isEdit && !form.password) errors.password = 'Password is required';
    if (!form.role) errors.role = 'Role is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add/Edit User handler
  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = isEdit ? `/api/admin/users/${form.id}` : '/api/admin/users';
      const method = isEdit ? 'PUT' : 'POST';
      const body = JSON.stringify({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role.toUpperCase(),

      });
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body
      });
      if (!res.ok) throw new Error('Failed to save user');
      toast.success(isEdit ? 'User updated!' : 'User added!');
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Error saving user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleImport = async (e) => {
    e.preventDefault();
    if (!fileInputRef.current.files[0]) return toast.error('Please select a file');
    setImportLoading(true);
    setImportResult(null);
    try {
      const formData = new FormData();
      formData.append('file', fileInputRef.current.files[0]);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/users/import', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Import failed');
      setImportResult(data);
      toast.success('Import complete');
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Import failed');
    } finally {
      setImportLoading(false);
    }
  };

  const handleExportExcel = () => {
    const token = localStorage.getItem('token');
    const url = `/api/admin/users/export-xlsx`;
    fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('Failed to export Excel');
        return res.blob();
      })
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'users.xlsx';
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch(err => toast.error(err.message || 'Export failed'));
  };

  const openDeleteDialog = (user) => {
    setSelectedUser(user);
    setDeleteDialogOpen(true);
  };
  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedUser(null);
  };
  const handleDelete = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = `/api/admin/users/${selectedUser.id}?role=${selectedUser.role.toUpperCase()}`;
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete user');
      toast.success('User deleted!');
      setDeleteDialogOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Error deleting user');
    } finally {
      setActionLoading(false);
      setSelectedUser(null);
    }
  };

  const openResetDialog = (user) => {
    setSelectedUser(user);
    setResetDialogOpen(true);
  };
  const closeResetDialog = () => {
    setResetDialogOpen(false);
    setSelectedUser(null);
  };
  const handleResetPassword = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = `/api/admin/users/${selectedUser.id}/reset-password`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: selectedUser.role.toUpperCase() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      toast.success('Password reset!');
      // Optionally show new password: toast(`New password: ${data.newPassword}`);
      setResetDialogOpen(false);
    } catch (err) {
      toast.error(err.message || 'Error resetting password');
    } finally {
      setActionLoading(false);
      setSelectedUser(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <Card className="glass-card bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 border border-purple-800/40 shadow-xl">
          <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <CardTitle className="text-2xl font-bold text-white">User Management</CardTitle>
            <div className="flex gap-2">
              <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold px-5 py-2 rounded-lg shadow-md hover:scale-105 transition-all" onClick={handleExportExcel}>Export as Excel</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="px-4 py-2 rounded-lg bg-black/30 border border-purple-800/40 text-white placeholder:text-purple-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="px-4 py-2 rounded-lg bg-black/30 border border-purple-800/40 text-white"
              >
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="overflow-x-auto rounded-xl shadow-lg">
              <table className="min-w-full bg-gradient-to-br from-purple-900/60 to-blue-900/60 text-white rounded-xl">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Role</th>

                    <th className="px-4 py-3 text-left font-semibold text-purple-200">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="text-center text-purple-300 py-8">Loading...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td colSpan={4} className="text-center text-purple-300 py-8">No users found.</td></tr>
                  ) : (
                    filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-purple-800/30 transition-all">
                        <td className="px-4 py-3">{user.name}</td>
                        <td className="px-4 py-3">{user.email}</td>
                        <td className="px-4 py-3">{user.role}</td>

                        <td className="px-4 py-3 flex gap-2">
                          <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white rounded-lg" onClick={() => openDeleteDialog(user)}>Delete</Button>
                          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg" onClick={() => openResetDialog(user)}>Reset Password</Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        {/* Add/Edit User Modal */}
        {/* Bulk Import Dialog */}
        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={closeDeleteDialog}>
          <DialogContent onClose={closeDeleteDialog} className="">
            <DialogHeader>
              <DialogTitle>
                <Trash2 className="inline-block mr-2 text-red-400 drop-shadow-glow animate-pulse" />
                Delete User
              </DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Are you sure you want to delete <span className="font-semibold text-white/90">{selectedUser?.name}</span>? This action cannot be undone.
            </DialogDescription>
            <DialogFooter>
              <button type="button" variant="outline" onClick={closeDeleteDialog} disabled={actionLoading} className="bg-white/10 border border-purple-700/40 text-purple-200 hover:bg-white/20 hover:text-white focus:shadow-glow transition-all duration-200">Cancel</button>
              <button type="button" className="bg-red-600 text-white shadow-lg hover:bg-red-700 focus:shadow-glow transition-all duration-200" onClick={handleDelete} disabled={actionLoading}>{actionLoading ? 'Deleting...' : 'Delete'}</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {/* Reset Password Confirmation Dialog */}
        <Dialog open={resetDialogOpen} onOpenChange={closeResetDialog}>
          <DialogContent onClose={closeResetDialog} className="">
            <DialogHeader>
              <DialogTitle>
                <Lock className="inline-block mr-2 text-purple-400 drop-shadow-glow animate-pulse" />
                Reset Password
              </DialogTitle>
            </DialogHeader>
            <DialogDescription>
              Are you sure you want to reset the password for <span className="font-semibold text-white/90">{selectedUser?.name}</span>? A new password will be generated and sent to their email.
            </DialogDescription>
            <DialogFooter>
              <button type="button" variant="outline" onClick={closeResetDialog} disabled={actionLoading} className="bg-white/10 border border-purple-700/40 text-purple-200 hover:bg-white/20 hover:text-white focus:shadow-glow transition-all duration-200">Cancel</button>
              <button type="button" className="bg-purple-600 text-white shadow-lg hover:bg-purple-700 focus:shadow-glow transition-all duration-200" onClick={handleResetPassword} disabled={actionLoading}>{actionLoading ? 'Resetting...' : 'Reset Password'}</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default UserManagement; 