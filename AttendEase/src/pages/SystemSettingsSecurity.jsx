import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { securitySettings } from '../securitySettings';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '../components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../components/ui/table';
import { SelectItem } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {Shield, Users, FileText, Activity, Download} from 'lucide-react';
import toast from 'react-hot-toast';

const SystemSettingsSecurity = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [systemLogs, setSystemLogs] = useState([]);
  const [auditTrails, setAuditTrails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [isEditRole, setIsEditRole] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [security, setSecuritySettings] = useState({
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      maxAge: 90
    },
    twoFactorAuth: {
      enabled: false,
      method: 'email'
    },
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    lockoutDuration: 15
  });
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [rolesRes, permissionsRes, logsRes, auditRes] = await Promise.all([
        fetch('/api/admin/roles', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/permissions', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/system-logs', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/audit-trails', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [rolesData, permissionsData, logsData, auditData] = await Promise.all([
        rolesRes.json(),
        permissionsRes.json(),
        logsRes.json(),
        auditRes.json()
      ]);

      setRoles(rolesData.data || []);
      setPermissions(permissionsData.data || []);
      setSystemLogs(logsData.data || []);
      setAuditTrails(auditData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const openRoleModal = (role = null) => {
    if (role) {
      setIsEditRole(true);
      setSelectedRole(role);
      setRoleForm({
        name: role.name,
        description: role.description || '',
        permissions: role.permissions || []
      });
    } else {
      setIsEditRole(false);
      setSelectedRole(null);
      setRoleForm({
        name: '',
        description: '',
        permissions: []
      });
    }
    setRoleModalOpen(true);
  };

  const handleSaveRole = async () => {
    if (!roleForm.name) {
      toast.error('Role name is required');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = isEditRole 
        ? `/api/admin/roles/${selectedRole.id}`
        : '/api/admin/roles';
      const method = isEditRole ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(roleForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save role');

      toast.success(isEditRole ? 'Role updated!' : 'Role created!');
      setRoleModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async (role) => {
    if (!confirm(`Are you sure you want to delete role "${role.name}"?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/roles/${role.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to delete role');

      toast.success('Role deleted!');
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete role');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSecuritySettings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/security-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(securitySettings)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save settings');

      toast.success('Security settings updated!');
    } catch (error) {
      toast.error(error.message || 'Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleBackupDatabase = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/backup', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `database-backup-${new Date().toISOString().split('T')[0]}.sql`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Database backup created successfully!');
    } catch (error) {
      toast.error('Failed to create backup');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreDatabase = async (file) => {
    if (!file) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('backup', file);

      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to restore database');

      toast.success('Database restored successfully!');
      setBackupModalOpen(false);
    } catch (error) {
      toast.error(error.message || 'Failed to restore database');
    } finally {
      setLoading(false);
    }
  };

  const getLogLevelBadge = (level) => {
    const variants = {
      info: 'default',
      warning: 'secondary',
      error: 'destructive',
      debug: 'outline'
    };
    return <Badge variant={variants[level] || 'default'}>{level.toUpperCase()}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">System Settings & Security</h1>
          <p className="text-white/70">Manage roles, permissions, security settings, and system logs</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => openRoleModal()} className="bg-blue-600 hover:bg-blue-700">
            <Users className="w-4 h-4 mr-2" />
            Create Role
          </Button>
          <Button onClick={handleBackupDatabase} className="bg-ae-bg-base text-ae-text-primary">
            <Download className="w-4 h-4 mr-2" />
            Backup Database
          </Button>
        </div>
      </div>

      <Tabs defaultValue="roles" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Roles & Permissions
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Security Settings
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            System Logs
          </TabsTrigger>
          <TabsTrigger value="audit" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Audit Trails
          </TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Roles & Permissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Users</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">{role.name}</TableCell>
                      <TableCell>{role.description || '-'}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(role.permissions || []).slice(0, 3).map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                          {(role.permissions || []).length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{(role.permissions || []).length - 3} more
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{role.userCount || 0}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openRoleModal(role)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteRole(role)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Password Policy */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Password Policy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="minLength">Minimum Length</Label>
                    <Input
                      id="minLength"
                      type="number"
                      value={securitySettings.passwordPolicy.minLength}
                      onChange={(e) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          minLength: parseInt(e.target.value)
                        }
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxAge">Maximum Age (days)</Label>
                    <Input
                      id="maxAge"
                      type="number"
                      value={securitySettings.passwordPolicy.maxAge}
                      onChange={(e) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          maxAge: parseInt(e.target.value)
                        }
                      })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="requireUppercase"
                      checked={securitySettings.passwordPolicy.requireUppercase}
                      onCheckedChange={(checked) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          requireUppercase: checked
                        }
                      })}
                    />
                    <Label htmlFor="requireUppercase">Require Uppercase</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="requireLowercase"
                      checked={securitySettings.passwordPolicy.requireLowercase}
                      onCheckedChange={(checked) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          requireLowercase: checked
                        }
                      })}
                    />
                    <Label htmlFor="requireLowercase">Require Lowercase</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="requireNumbers"
                      checked={securitySettings.passwordPolicy.requireNumbers}
                      onCheckedChange={(checked) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          requireNumbers: checked
                        }
                      })}
                    />
                    <Label htmlFor="requireNumbers">Require Numbers</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="requireSpecialChars"
                      checked={securitySettings.passwordPolicy.requireSpecialChars}
                      onCheckedChange={(checked) => setSecuritySettings({
                        ...security,
                        passwordPolicy: {
                          ...securitySettings.passwordPolicy,
                          requireSpecialChars: checked
                        }
                      })}
                    />
                    <Label htmlFor="requireSpecialChars">Require Special Characters</Label>
                  </div>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Two-Factor Authentication</h3>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="twoFactorEnabled"
                    checked={securitySettings.twoFactorAuth.enabled}
                    onCheckedChange={(checked) => setSecuritySettings({
                      ...security,
                      twoFactorAuth: {
                        ...securitySettings.twoFactorAuth,
                        enabled: checked
                      }
                    })}
                  />
                  <Label htmlFor="twoFactorEnabled">Enable 2FA</Label>
                </div>
                {securitySettings.twoFactorAuth.enabled && (
                  <div>
                    <Label htmlFor="twoFactorMethod">2FA Method</Label>
                    <Select 
                      value={securitySettings.twoFactorAuth.method} 
                      onValueChange={(value) => setSecuritySettings({
                        ...security,
                        twoFactorAuth: {
                          ...securitySettings.twoFactorAuth,
                          method: value
                        }
                      })}
                    >
                      <SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="app">Authenticator App</SelectItem>
                        </SelectContent>
                      </SelectTrigger>
                    </Select>
                  </div>
                )}
              </div>

              {/* Session Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Session Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                    <Input
                      id="sessionTimeout"
                      type="number"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => setSecuritySettings({
                        ...security,
                        sessionTimeout: parseInt(e.target.value)
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                    <Input
                      id="maxLoginAttempts"
                      type="number"
                      value={securitySettings.maxLoginAttempts}
                      onChange={(e) => setSecuritySettings({
                        ...security,
                        maxLoginAttempts: parseInt(e.target.value)
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lockoutDuration">Lockout Duration (minutes)</Label>
                    <Input
                      id="lockoutDuration"
                      type="number"
                      value={securitySettings.lockoutDuration}
                      onChange={(e) => setSecuritySettings({
                        ...security,
                        lockoutDuration: parseInt(e.target.value)
                      })}
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleSaveSecuritySettings} className="w-full">
                Save Security Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                System Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Component</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>User</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {systemLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{new Date(log.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{getLogLevelBadge(log.level)}</TableCell>
                      <TableCell>{log.component}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={log.message}>
                          {log.message}
                        </div>
                      </TableCell>
                      <TableCell>{log.user || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Audit Trails
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Resource</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditTrails.map((audit) => (
                    <TableRow key={audit.id}>
                      <TableCell>{new Date(audit.timestamp).toLocaleString()}</TableCell>
                      <TableCell className="font-medium">{audit.user}</TableCell>
                      <TableCell>
                        <Badge variant={audit.action === 'CREATE' ? 'default' : audit.action === 'UPDATE' ? 'secondary' : 'destructive'}>
                          {audit.action}
                        </Badge>
                      </TableCell>
                      <TableCell>{audit.resource}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={audit.details}>
                          {audit.details}
                        </div>
                      </TableCell>
                      <TableCell>{audit.ipAddress}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Role Modal */}
      <Dialog open={roleModalOpen} onOpenChange={setRoleModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEditRole ? 'Edit Role' : 'Create Role'}</DialogTitle>
            <DialogDescription>
              {isEditRole ? 'Update role and permissions' : 'Create a new role with specific permissions'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="roleName" className="text-right">Name</Label>
              <Input
                id="roleName"
                value={roleForm.name}
                onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                className="col-span-3"
                placeholder="Role name..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="roleDescription" className="text-right">Description</Label>
              <Input
                id="roleDescription"
                value={roleForm.description}
                onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                className="col-span-3"
                placeholder="Role description..."
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label className="text-right">Permissions</Label>
              <div className="col-span-3 max-h-48 overflow-y-auto border rounded-md p-2">
                {permissions.map((permission) => (
                  <div key={permission.id} className="flex items-center space-x-2 mb-2">
                    <input
                      type="checkbox"
                      id={`permission-${permission.id}`}
                      checked={roleForm.permissions.includes(permission.name)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setRoleForm({ ...roleForm, permissions: [...roleForm.permissions, permission.name] });
                        } else {
                          setRoleForm({ ...roleForm, permissions: roleForm.permissions.filter(p => p !== permission.name) });
                        }
                      }}
                    />
                    <label htmlFor={`permission-${permission.id}`} className="text-sm">
                      {permission.name} - {permission.description}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRole}>
              {isEditRole ? 'Update' : 'Create'} Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Backup/Restore Modal */}
      <Dialog open={backupModalOpen} onOpenChange={setBackupModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Database Backup & Restore</DialogTitle>
            <DialogDescription>
              Restore database from a backup file
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="backupFile" className="text-right">Backup File</Label>
              <Input
                id="backupFile"
                type="file"
                accept=".sql"
                onChange={(e) => {
                  if (e.target.files[0]) {
                    handleRestoreDatabase(e.target.files[0]);
                  }
                }}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBackupModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setBackupModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SystemSettingsSecurity;
import { Settings } from 'lucide-react';
import { Edit } from 'lucide-react'; 