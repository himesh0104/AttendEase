import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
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
import {LifeBuoy, MessageSquare, Phone, Mail} from 'lucide-react';
import toast from 'react-hot-toast';

const SupportFeedback = () => {
  const [supportTickets, setSupportTickets] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [responseForm, setResponseForm] = useState({
    status: 'resolved',
    response: '',
    priority: 'normal'
  });
  const [filters, setFilters] = useState({
    type: 'tickets',
    status: 'all',
    priority: 'all'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [ticketsRes, feedbackRes] = await Promise.all([
        fetch('/api/admin/support-tickets', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/feedback', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [ticketsData, feedbackData] = await Promise.all([
        ticketsRes.json(),
        feedbackRes.json()
      ]);

      setSupportTickets(ticketsData.data || []);
      setFeedback(feedbackData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const openResponseModal = (ticket) => {
    setSelectedTicket(ticket);
    setResponseForm({
      status: ticket.status === 'open' ? 'in_progress' : 'resolved',
      response: '',
      priority: ticket.priority || 'normal'
    });
    setResponseModalOpen(true);
  };

  const handleResponse = async () => {
    if (!responseForm.response) {
      toast.error('Please provide a response');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/support-tickets/${selectedTicket.id}/respond`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(responseForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to respond to ticket');

      toast.success('Response sent successfully!');
      setResponseModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to respond to ticket');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTicket = async (ticket) => {
    if (!confirm(`Are you sure you want to delete this ${ticket.type}?`)) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = ticket.type === 'ticket' 
        ? `/api/admin/support-tickets/${ticket.id}`
        : `/api/admin/feedback/${ticket.id}`;

      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to delete');

      toast.success(`${ticket.type === 'ticket' ? 'Ticket' : 'Feedback'} deleted!`);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      open: 'secondary',
      in_progress: 'default',
      resolved: 'default',
      closed: 'outline'
    };
    const safeStatus = status || 'open';
    return <Badge variant={variants[safeStatus] || 'secondary'}>{safeStatus.replace('_', ' ').toUpperCase()}</Badge>;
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
      technical: 'default',
      feature: 'secondary',
      bug: 'destructive',
      general: 'outline'
    };
    const safeType = type || 'general';
    return <Badge variant={variants[safeType] || 'outline'}>{safeType.toUpperCase()}</Badge>;
  };

  const filteredTickets = supportTickets.filter(ticket => {
    if (filters.status !== 'all' && ticket.status !== filters.status) return false;
    if (filters.priority !== 'all' && ticket.priority !== filters.priority) return false;
    return true;
  });

  const filteredFeedback = feedback.filter(item => {
    if (filters.status !== 'all' && item.status !== filters.status) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ae-bg-base text-ae-text-primary">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-ae-bg-base text-ae-text-primary">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Support & Feedback</h1>
          <p className="text-white/70">Manage support tickets and user feedback</p>
        </div>
        <div className="flex gap-3">
          <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
            <SelectTrigger className="w-32">
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </SelectTrigger>
          </Select>
          <Select value={filters.priority} onValueChange={(value) => setFilters({ ...filters, priority: value })}>
            <SelectTrigger className="w-32">
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </SelectTrigger>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="tickets" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="tickets" className="flex items-center gap-2">
            <LifeBuoy className="w-4 h-4" />
            Support Tickets ({filteredTickets.length})
          </TabsTrigger>
          <TabsTrigger value="feedback" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Feedback ({filteredFeedback.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tickets" className="space-y-4">
          <Card className="bg-ae-bg-surface border border-ae-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LifeBuoy className="w-5 h-5" />
                Support Tickets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{ticket.user?.name || 'Unknown'}</div>
                          <div className="text-sm text-gray-500">{ticket.user?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{ticket.subject}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">
                            {ticket.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(ticket.type)}</TableCell>
                      <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                      <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                      <TableCell>{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {ticket.status !== 'closed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openResponseModal(ticket)}
                            >
                              Respond
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTicket({ ...ticket, type: 'ticket' })}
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

        <TabsContent value="feedback" className="space-y-4">
          <Card className="bg-ae-bg-surface border border-ae-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                User Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Feedback</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFeedback.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{item.user?.name || 'Anonymous'}</div>
                          <div className="text-sm text-gray-500">{item.user?.email || 'No email'}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getTypeBadge(item.category)}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={item.message}>
                          {item.message}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-lg ${i < item.rating ? 'text-yellow-400' : 'text-gray-400'}`}>
                              ★
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(item.status)}</TableCell>
                      <TableCell>{new Date(item.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {item.status === 'open' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openResponseModal({ ...item, type: 'feedback' })}
                            >
                              Review
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTicket({ ...item, type: 'feedback' })}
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

      {/* Contact Information */}
      <Card className="bg-ae-bg-surface border border-ae-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Technical Support Contact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <Phone className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Phone Support</h4>
                <p className="text-sm text-gray-400">+1 (555) 123-4567</p>
                <p className="text-xs text-gray-500">Mon-Fri 9AM-6PM EST</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-lg bg-green-100">
                <Mail className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Email Support</h4>
                <p className="text-sm text-gray-400">support@attendease.com</p>
                <p className="text-xs text-gray-500">24/7 Response</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-3 rounded-lg bg-ae-bg-base text-ae-text-primary">
                <LifeBuoy className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-white">Live Chat</h4>
                <p className="text-sm text-gray-400">Available on website</p>
                <p className="text-xs text-gray-500">Mon-Fri 8AM-8PM EST</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Response Modal */}
      <Dialog open={responseModalOpen} onOpenChange={setResponseModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {selectedTicket?.type === 'feedback' ? 'Review Feedback' : 'Respond to Ticket'}
            </DialogTitle>
            <DialogDescription>
              {selectedTicket?.type === 'feedback' 
                ? 'Review and respond to user feedback'
                : 'Provide a response to the support ticket'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {selectedTicket?.type === 'ticket' && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="status" className="text-right">Status</Label>
                  <Select value={responseForm.status} onValueChange={(value) => setResponseForm({ ...responseForm, status: value })}>
                    <SelectTrigger className="col-span-3">
                      <SelectContent>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </SelectTrigger>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="priority" className="text-right">Priority</Label>
                  <Select value={responseForm.priority} onValueChange={(value) => setResponseForm({ ...responseForm, priority: value })}>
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
              </>
            )}
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="response" className="text-right">Response</Label>
              <Textarea
                id="response"
                value={responseForm.response}
                onChange={(e) => setResponseForm({ ...responseForm, response: e.target.value })}
                className="col-span-3"
                placeholder={selectedTicket?.type === 'feedback' ? 'Add your review or response...' : 'Provide a detailed response...'}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResponseModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleResponse}>
              {selectedTicket?.type === 'feedback' ? 'Submit Review' : 'Send Response'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SupportFeedback;
import { User } from 'lucide-react'; 