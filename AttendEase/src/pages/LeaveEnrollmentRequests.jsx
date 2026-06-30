import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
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
import {BookOpen, XCircle} from 'lucide-react';
import toast from 'react-hot-toast';

const LeaveEnrollmentRequests = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [enrollmentRequests, setEnrollmentRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [responseForm, setResponseForm] = useState({
    status: 'approved',
    reason: ''
  });
  const [filters, setFilters] = useState({
    type: 'leave',
    status: 'all'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const [leaveRes, enrollmentRes] = await Promise.all([
        fetch('/api/admin/leave-requests', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/enrollment-requests', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const [leaveData, enrollmentData] = await Promise.all([
        leaveRes.json(),
        enrollmentRes.json()
      ]);

      setLeaveRequests(leaveData.data || []);
      setEnrollmentRequests(enrollmentData.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const openResponseModal = (request, type) => {
    setSelectedRequest({ ...request, type });
    setResponseForm({
      status: 'approved',
      reason: ''
    });
    setResponseModalOpen(true);
  };

  const handleResponse = async () => {
    if (!responseForm.reason && responseForm.status === 'rejected') {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = selectedRequest.type === 'leave' 
        ? `/api/admin/leave-requests/${selectedRequest.id}/respond`
        : `/api/admin/enrollment-requests/${selectedRequest.id}/respond`;

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(responseForm)
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to respond to request');

      toast.success(`Request ${responseForm.status}!`);
      setResponseModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to respond to request');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status.toUpperCase()}</Badge>;
  };

  const getRequestTypeBadge = (type) => {
    const variants = {
      sick: 'destructive',
      personal: 'secondary',
      academic: 'default',
      other: 'outline'
    };
    const safeType = type || 'other';
    return <Badge variant={variants[safeType] || 'outline'}>{safeType.toUpperCase()}</Badge>;
  };

  const filteredLeaveRequests = leaveRequests.filter(request => {
    if (filters.status !== 'all' && request.status !== filters.status) return false;
    return true;
  });

  const filteredEnrollmentRequests = enrollmentRequests.filter(request => {
    if (filters.status !== 'all' && request.status !== filters.status) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ae-bg-base text-ae-text-primary">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-ae-bg-base text-ae-text-primary">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Leave & Enrollment Requests</h1>
          <p className="opacity-70">Manage leave requests and course enrollment requests</p>
        </div>
        <div className="flex gap-3">
          <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
            <SelectTrigger className="w-48">
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </SelectTrigger>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="leave" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="leave" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Leave Requests ({filteredLeaveRequests.length})
          </TabsTrigger>
          <TabsTrigger value="enrollment" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Enrollment Requests ({filteredEnrollmentRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="leave" className="space-y-4">
          <Card className="bg-ae-bg-surface border border-ae-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Leave Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Requester</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>To</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeaveRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{request.user?.name || 'Unknown'}</div>
                          <div className="text-sm opacity-70">{request.user?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>{getRequestTypeBadge(request.type)}</TableCell>
                      <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={request.reason}>
                          {request.reason}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        {request.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openResponseModal(request, 'leave')}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setResponseForm({ status: 'rejected', reason: '' });
                                openResponseModal(request, 'leave');
                              }}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                        {request.status !== 'pending' && (
                          <div className="text-sm opacity-70">
                            {request.status === 'approved' ? 'Approved' : 'Rejected'}
                            {request.adminResponse && (
                              <div className="text-xs mt-1">{request.adminResponse}</div>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="enrollment" className="space-y-4">
          <Card className="bg-ae-bg-surface border border-ae-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Enrollment Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEnrollmentRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{request.student?.name || 'Unknown'}</div>
                          <div className="text-sm opacity-70">{request.student?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{request.course?.name || 'Unknown'}</div>
                          <div className="text-sm opacity-70">{request.course?.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>{new Date(request.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={request.reason}>
                          {request.reason || 'No reason provided'}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        {request.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openResponseModal(request, 'enrollment')}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setResponseForm({ status: 'rejected', reason: '' });
                                openResponseModal(request, 'enrollment');
                              }}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                        {request.status !== 'pending' && (
                          <div className="text-sm opacity-70">
                            {request.status === 'approved' ? 'Approved' : 'Rejected'}
                            {request.adminResponse && (
                              <div className="text-xs mt-1">{request.adminResponse}</div>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Response Modal */}
      <Dialog open={responseModalOpen} onOpenChange={setResponseModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {responseForm.status === 'approved' ? 'Approve' : 'Reject'} Request
            </DialogTitle>
            <DialogDescription>
              {selectedRequest?.type === 'leave' 
                ? 'Respond to leave request'
                : 'Respond to enrollment request'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select value={responseForm.status} onValueChange={(value) => setResponseForm({ ...responseForm, status: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectContent>
                    <SelectItem value="approved">Approve</SelectItem>
                    <SelectItem value="rejected">Reject</SelectItem>
                  </SelectContent>
                </SelectTrigger>
              </Select>
            </div>
            {responseForm.status === 'rejected' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="reason" className="text-right">Reason</Label>
                <Textarea
                  id="reason"
                  value={responseForm.reason}
                  onChange={(e) => setResponseForm({ ...responseForm, reason: e.target.value })}
                  className="col-span-3"
                  placeholder="Reason for rejection..."
                />
              </div>
            )}
            {responseForm.status === 'approved' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="reason" className="text-right">Comment (Optional)</Label>
                <Textarea
                  id="reason"
                  value={responseForm.reason}
                  onChange={(e) => setResponseForm({ ...responseForm, reason: e.target.value })}
                  className="col-span-3"
                  placeholder="Additional comment..."
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResponseModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleResponse}
              className={responseForm.status === 'approved' ? 'bg-green-600 hover:bg-ae-bg-base text-ae-text-primary' : 'bg-red-600 hover:bg-ae-bg-base text-ae-text-primary'}
            >
              {responseForm.status === 'approved' ? 'Approve' : 'Reject'} Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveEnrollmentRequests;
import { CheckCircle } from 'lucide-react';
import { Calendar } from 'lucide-react'; 