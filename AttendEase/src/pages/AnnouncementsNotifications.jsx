import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger } from '../components/ui/select';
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
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {Megaphone, Send, History, Users} from 'lucide-react';
import toast from 'react-hot-toast';

const AnnouncementsNotifications = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [isEditTemplate, setIsEditTemplate] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [sendForm, setSendForm] = useState({
    title: '',
    message: '',
    type: 'announcement',
    priority: 'normal',
    targetType: 'all',
    targetRoles: [],
    targetDepartments: [],
    scheduledFor: ''
  });
  const [templateForm, setTemplateForm] = useState({
    name: '',
    title: '',
    message: '',
    type: 'announcement',
    priority: 'normal'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [announcementsRes, templatesRes, departmentsRes] = await Promise.all([
        fetch('/api/admin/announcements', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/notification-templates', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/departments', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [announcementsData, templatesData, departmentsData] = await Promise.all([
        announcementsRes.json(),
        templatesRes.json(),
        departmentsRes.json()
      ]);

      setAnnouncements(announcementsData.data || []);
      setTemplates(templatesData.data || []);
      setDepartments(departmentsData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const openSendModal = () => {
    setSendForm({
      title: '',
      message: '',
      type: 'announcement',
      priority: 'normal',
      targetType: 'all',
      targetRoles: [],
      targetDepartments: [],
      scheduledFor: ''
    });
    setSendModalOpen(true);
  };

  const handleSendAnnouncement = async () => {
    if (!sendForm.title || !sendForm.message) {
      toast.error('Title and message are required');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(sendForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to send announcement');

      toast.success('Announcement sent successfully!');
      setSendModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to send announcement');
    } finally {
      setLoading(false);
    }
  };

  const openTemplateModal = (template = null) => {
    if (template) {
      setIsEditTemplate(true);
      setSelectedTemplate(template);
      setTemplateForm({
        name: template.name,
        title: template.title,
        message: template.message,
        type: template.type,
        priority: template.priority
      });
    } else {
      setIsEditTemplate(false);
      setSelectedTemplate(null);
      setTemplateForm({
        name: '',
        title: '',
        message: '',
        type: 'announcement',
        priority: 'normal'
      });
    }
    setTemplateModalOpen(true);
  };

  const handleSaveTemplate = async () => {
    if (!templateForm.name || !templateForm.title || !templateForm.message) {
      toast.error('Name, title, and message are required');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = isEditTemplate 
        ? `/api/admin/notification-templates/${selectedTemplate.id}`
        : '/api/admin/notification-templates';
      const method = isEditTemplate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(templateForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save template');

      toast.success(isEditTemplate ? 'Template updated!' : 'Template created!');
      setTemplateModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTemplate = async (template) => {
    if (!confirm(`Are you sure you want to delete template "${template.name}"?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/notification-templates/${template.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to delete template');

      toast.success('Template deleted!');
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete template');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (announcement) => {
    if (!confirm(`Are you sure you want to delete this announcement?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/announcements/${announcement.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to delete announcement');

      toast.success('Announcement deleted!');
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete announcement');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      low: 'secondary',
      normal: 'default',
      high: 'destructive',
      urgent: 'destructive'
    };
    const safePriority = priority || 'normal';
    return <Badge variant={variants[safePriority] || 'default'}>{safePriority.toUpperCase()}</Badge>;
  };

  const getTypeBadge = (type) => {
    const variants = {
      announcement: 'default',
      notification: 'secondary',
      alert: 'destructive',
      reminder: 'outline'
    };
    const safeType = type || 'announcement';
    return <Badge variant={variants[safeType] || 'default'}>{safeType.toUpperCase()}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 bobg-ae-bg-surface border border-ae-border"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Announcements & Notifications</h1>
          <p className="text-white/70">Send announcements and manage notification templates</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={openSendModal} className="bg-blue-600 hover:bg-blue-700">
            <Send className="w-4 h-4 mr-2" />
            Send Announcement
          </Button>
          <Button onClick={() => openTemplateModal()} className="bg-ae-bg-base text-ae-text-primary">
            <Settings className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      <Tabs defaultValue="announcements" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="announcements" className="flex items-center gap-2">
            <Megaphone className="w-4 h-4" />
            Announcements ({announcements.length})
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Templates ({templates.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="announcements" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Announcement History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Sent Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {announcements.map((announcement) => (
                    <TableRow key={announcement.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{announcement.title}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {announcement.message}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(announcement.type)}</TableCell>
                      <TableCell>{getPriorityBadge(announcement.priority)}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {announcement.targetType === 'all' && 'All Users'}
                          {announcement.targetType === 'roles' && (
                            <div>
                              <div>Roles: {announcement.targetRoles?.join(', ') || 'None'}</div>
                              {announcement.targetDepartments?.length > 0 && (
                                <div>Depts: {announcement.targetDepartments.join(', ')}</div>
                              )}
                            </div>
                          )}
                          {announcement.targetType === 'departments' && (
                            <div>Departments: {announcement.targetDepartments?.join(', ') || 'None'}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(announcement.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteAnnouncement(announcement)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card className="card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Notification Templates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell>
                        <div>
                          <div>{template.title}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {template.message}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(template.type)}</TableCell>
                      <TableCell>{getPriorityBadge(template.priority)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openTemplateModal(template)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTemplate(template)}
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
      </Tabs>

      {/* Send Announcement Modal */}
      <Dialog open={sendModalOpen} onOpenChange={setSendModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Send Announcement</DialogTitle>
            <DialogDescription>
              Send announcements to users based on roles and departments
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">Title</Label>
              <Input
                id="title"
                value={sendForm.title}
                onChange={(e) => setSendForm({ ...sendForm, title: e.target.value })}
                className="col-span-3"
                placeholder="Announcement title..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="message" className="text-right">Message</Label>
              <Textarea
                id="message"
                value={sendForm.message}
                onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })}
                className="col-span-3"
                placeholder="Announcement message..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">Type</Label>
              <Select value={sendForm.type} onValueChange={(value) => setSendForm({ ...sendForm, type: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="announcement">Announcement</SelectItem>
                    <SelectItem value="notification">Notification</SelectItem>
                    <SelectItem value="alert">Alert</SelectItem>
                    <SelectItem value="reminder">Reminder</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="priority" className="text-right">Priority</Label>
              <Select value={sendForm.priority} onValueChange={(value) => setSendForm({ ...sendForm, priority: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="targetType" className="text-right">Target</Label>
              <Select value={sendForm.targetType} onValueChange={(value) => setSendForm({ ...sendForm, targetType: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="roles">Specific Roles</SelectItem>
                    <SelectItem value="departments">Specific Departments</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            {sendForm.targetType === 'roles' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Roles</Label>
                <div className="col-span-3 space-y-2">
                  {['STUDENT', 'FACULTY', 'ADMIN'].map((role) => (
                    <div key={role} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`role-${role}`}
                        checked={sendForm.targetRoles.includes(role)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSendForm({ ...sendForm, targetRoles: [...sendForm.targetRoles, role] });
                          } else {
                            setSendForm({ ...sendForm, targetRoles: sendForm.targetRoles.filter(r => r !== role) });
                          }
                        }}
                      />
                      <label htmlFor={`role-${role}`} className="text-sm">{role}</label>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {sendForm.targetType === 'departments' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Departments</Label>
                <div className="col-span-3 max-h-32 overflow-y-auto border rounded-md p-2">
                  {departments.map((dept) => (
                    <div key={dept.id} className="flex items-center space-x-2 mb-2">
                      <input
                        type="checkbox"
                        id={`dept-${dept.id}`}
                        checked={sendForm.targetDepartments.includes(dept.name)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSendForm({ ...sendForm, targetDepartments: [...sendForm.targetDepartments, dept.name] });
                          } else {
                            setSendForm({ ...sendForm, targetDepartments: sendForm.targetDepartments.filter(d => d !== dept.name) });
                          }
                        }}
                      />
                      <label htmlFor={`dept-${dept.id}`} className="text-sm">{dept.name}</label>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="scheduledFor" className="text-right">Schedule (Optional)</Label>
              <Input
                id="scheduledFor"
                type="datetime-local"
                value={sendForm.scheduledFor}
                onChange={(e) => setSendForm({ ...sendForm, scheduledFor: e.target.value })}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSendModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendAnnouncement}>
              Send Announcement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template Modal */}
      <Dialog open={templateModalOpen} onOpenChange={setTemplateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEditTemplate ? 'Edit Template' : 'Create Template'}</DialogTitle>
            <DialogDescription>
              {isEditTemplate ? 'Update notification template' : 'Create a new notification template'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="templateName" className="text-right">Name</Label>
              <Input
                id="templateName"
                value={templateForm.name}
                onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                className="col-span-3"
                placeholder="Template name..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="templateTitle" className="text-right">Title</Label>
              <Input
                id="templateTitle"
                value={templateForm.title}
                onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })}
                className="col-span-3"
                placeholder="Template title..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="templateMessage" className="text-right">Message</Label>
              <Textarea
                id="templateMessage"
                value={templateForm.message}
                onChange={(e) => setTemplateForm({ ...templateForm, message: e.target.value })}
                className="col-span-3"
                placeholder="Template message..."
                rows={4}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="templateType" className="text-right">Type</Label>
              <Select value={templateForm.type} onValueChange={(value) => setTemplateForm({ ...templateForm, type: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="announcement">Announcement</SelectItem>
                    <SelectItem value="notification">Notification</SelectItem>
                    <SelectItem value="alert">Alert</SelectItem>
                    <SelectItem value="reminder">Reminder</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="templatePriority" className="text-right">Priority</Label>
              <Select value={templateForm.priority} onValueChange={(value) => setTemplateForm({ ...templateForm, priority: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTemplateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveTemplate}>
              {isEditTemplate ? 'Update' : 'Create'} Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnnouncementsNotifications;
import { Settings } from 'lucide-react';
import { Edit } from 'lucide-react'; 