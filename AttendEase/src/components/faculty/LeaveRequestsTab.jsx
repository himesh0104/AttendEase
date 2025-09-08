import { useState, useEffect } from 'react';
import {Card, CardContent} from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {Send, Trash2, Check, X, CalendarDays, Search, Filter, RefreshCw, MessageSquare, Bookmark, BookmarkCheck, Star, CalendarCheck, CalendarX, Download, Loader2, AlertTriangle} from 'lucide-react';
import { useFaculty } from '@/contexts/FacultyContext';
import { Calendar } from 'lucide-react';
import { DialogActions } from '@mui/material'; 
import { DialogTitle } from '@/components/ui/dialog';
import { DialogDescription } from '@/components/ui/dialog';
import { DialogHeader } from '@/components/ui/dialog';
import { CalendarClock } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';

const LeaveRequestsTab = () => {
  const { 
    leaveRequests, 
    leaveRequestsLoading, 
    createLeaveRequest, 
    deleteLeaveRequest, 
    updateLeaveRequest,
    fetchLeaveRequests 
  } = useFaculty();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeView, setActiveView] = useState('all');
  const [bookmarkedRequests, setBookmarkedRequests] = useState([]);
  const [newLeaveRequest, setNewLeaveRequest] = useState({
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    reason: '',
    type: 'personal',
    status: 'pending'
  });
  const [exporting, setExporting] = useState(false);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    if (!hasLoaded) {
      const loadData = async () => {
        try {
          setHasLoaded(true);
          await fetchLeaveRequests();
        } catch (err) {
          console.error('Failed to load leave requests:', err);
        }
      };
      loadData();
    }
  }, [fetchLeaveRequests, hasLoaded]);

  const handleRefresh = async () => {
    try {
      await fetchLeaveRequests();
      toast.success('Leave requests refreshed');
    } catch (err) {
      toast.error('Failed to refresh leave requests');
      console.error('Failed to refresh leave requests:', err);
    }
  };

  const toggleBookmark = (requestId) => {
    setBookmarkedRequests(prev => 
      prev.includes(requestId) 
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    );
  };

  const calculateDuration = () => {
    if (!newLeaveRequest.startDate || !newLeaveRequest.endDate) return null;
    const start = new Date(newLeaveRequest.startDate);
    const end = new Date(newLeaveRequest.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    if (newLeaveRequest.startDate < today) {
      setNewLeaveRequest(prev => ({ ...prev, startDate: today }));
    }
  }, [newLeaveRequest.startDate]);

  const validateLeaveRequest = () => {
    if (!newLeaveRequest.startDate) return "Start date is required";
    if (!newLeaveRequest.endDate) return "End date is required";
    if (!newLeaveRequest.reason) return "Reason is required";
    if (new Date(newLeaveRequest.startDate) > new Date(newLeaveRequest.endDate)) {
      return "End date must be after start date";
    }
    return "";
  };

  const handleCreateLeaveRequest = async () => {
    const validationError = validateLeaveRequest();
    if (validationError) {
      setError(validationError);
      toast.error(validationError);
      return;
    }
    try {
      await createLeaveRequest(newLeaveRequest);
      setShowCreateDialog(false);
      setNewLeaveRequest({
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(), 'yyyy-MM-dd'),
        reason: '',
        type: 'personal',
        status: 'pending'
      });
      setError('');
      toast.success('Leave request created successfully');
    } catch (error) {
      setError('Failed to create leave request. Please try again.');
      toast.error('Failed to create leave request');
      console.error('Error creating leave request:', error);
    }
  };

  const handleDeleteLeaveRequest = async (id) => {
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await deleteLeaveRequest(id);
      toast.success('Leave request deleted');
    } catch (error) {
      toast.error('Error deleting leave request');
      console.error('Error deleting leave request:', error);
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setActionLoading((prev) => ({ ...prev, [id]: true }));
    try {
      await updateLeaveRequest(id, status);
      toast.success(`Leave request ${status}`);
    } catch (error) {
      toast.error('Error updating leave request');
      console.error('Error updating leave request:', error);
    } finally {
      setActionLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30";
      case 'rejected':
        return "bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30";
      default:
        return "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CalendarCheck className="h-4 w-4 text-green-400" />;
      case 'rejected':
        return <CalendarX className="h-4 w-4 text-red-400" />;
      default:
        return <CalendarClock className="h-4 w-4 text-amber-400" />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'sick':
        return "bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30";
      case 'personal':
        return "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30";
      case 'vacation':
        return "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-300 border-green-500/30";
      default:
        return "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return format(date, 'MMM d, yyyy');
    }
  };

  // Filter and search logic
  const filteredRequests = leaveRequests?.filter(request => {
    if (!request || !request.id) return false;
    
    const matchesSearch = request.reason?.toLowerCase().includes(search.toLowerCase()) || 
                         request.type?.toLowerCase().includes(search.toLowerCase()) ||
                         request.studentName?.toLowerCase().includes(search.toLowerCase()) ||
                         request.studentId?.toLowerCase().includes(search.toLowerCase());
    
    const isBookmarked = bookmarkedRequests.includes(request.id);
    
    if (activeView === 'bookmarked') return isBookmarked && matchesSearch;
    if (filter === 'all') return matchesSearch;
    if (filter === 'pending') return request.status === 'pending' && matchesSearch;
    if (filter === 'approved') return request.status === 'approved' && matchesSearch;
    if (filter === 'rejected') return request.status === 'rejected' && matchesSearch;
    
    return matchesSearch;
  }) || [];

  const stats = {
    total: leaveRequests?.filter(r => r && r.id).length || 0,
    pending: leaveRequests?.filter(r => r && r.id && r.status === 'pending').length || 0,
    approved: leaveRequests?.filter(r => r && r.id && r.status === 'approved').length || 0,
    rejected: leaveRequests?.filter(r => r && r.id && r.status === 'rejected').length || 0,
    bookmarked: bookmarkedRequests.length,
    thisMonth: leaveRequests?.filter(r => {
      if (!r || !r.id) return false;
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return new Date(r.createdAt) > monthAgo;
    }).length || 0
  };

  // Export Leave Requests (CSV/JSON)
  const handleExport = async (format) => {
    try {
      setExporting(true);
      if (!leaveRequests || leaveRequests.length === 0) {
        toast.error('No leave requests to export');
        return;
      }
      let dataStr = '';
      let mimeType = '';
      let fileExt = '';
      if (format === 'csv') {
        // CSV header
        const header = ['ID', 'Student Name', 'Student ID', 'Type', 'Reason', 'Start Date', 'End Date', 'Status', 'Created At'];
        const rows = leaveRequests.map(r => [
          r.id,
          '"' + (r.studentName || '').replace(/"/g, '""') + '"',
          r.studentId,
          r.type,
          '"' + (r.reason || '').replace(/"/g, '""') + '"',
          r.startDate,
          r.endDate,
          r.status,
          r.createdAt
        ]);
        dataStr = [header, ...rows].map(r => r.join(',')).join('\n');
        mimeType = 'text/csv';
        fileExt = 'csv';
      } else {
        dataStr = JSON.stringify(leaveRequests, null, 2);
        mimeType = 'application/json';
        fileExt = 'json';
      }
      const blob = new Blob([dataStr], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leave-requests-${new Date().toISOString().split('T')[0]}.${fileExt}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Leave requests exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export leave requests');
    } finally {
      setExporting(false);
    }
  };

  if (leaveRequestsLoading && !hasLoaded) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="text-purple-300">Loading leave requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-2">
  <div>
    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
      <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
        <Calendar className="h-6 w-6 text-white" />
      </div>
      Leave Requests
    </h2>
    <p className="text-purple-300 mt-2">
      Review and manage student leave requests
    </p>
  </div>
  <div className="flex gap-3">
    <button 
      onClick={handleRefresh}
      disabled={leaveRequestsLoading || exporting}
      className="h-12 min-w-[140px] bg-gradient-to-r from-purple-500 to-purple-700 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-purple-600 transition-all focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
      aria-label="Refresh Leave Requests"
    >
      {leaveRequestsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
      Refresh
    </button>
    <button
      onClick={() => handleExport('csv')}
      disabled={exporting || leaveRequestsLoading}
      className="h-12 min-w-[140px] bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-green-400 focus:outline-none disabled:opacity-50"
      aria-label="Export Leave Requests as CSV"
    >
      {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      Export CSV
    </button>
    <button
      onClick={() => handleExport('json')}
      disabled={exporting || leaveRequestsLoading}
      className="h-12 min-w-[140px] bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-purple-600 transition-all focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none disabled:opacity-50"
      aria-label="Export Leave Requests as JSON"
    >
      {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      Export JSON
    </button>
    <button 
      onClick={() => setShowCreateDialog(true)}
      className="h-12 min-w-[180px] bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
    >
      <Calendar className="h-5 w-5" />
      New Leave Request
    </button>
  </div>
</div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-r from-purple-500/10 to-purple-600/10 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm">Total</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>
                  <Calendar className="h-8 w-8 text-purple-400" />
                </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-amber-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-300 text-sm">Pending</p>
                <p className="text-2xl font-bold text-white">{stats.pending}</p>
              </div>
              <CalendarClock className="h-8 w-8 text-amber-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm">Approved</p>
                <p className="text-2xl font-bold text-white">{stats.approved}</p>
              </div>
              <CalendarCheck className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-500/10 to-pink-500/10 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm">Rejected</p>
                <p className="text-2xl font-bold text-white">{stats.rejected}</p>
              </div>
              <CalendarX className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm">Bookmarked</p>
                <p className="text-2xl font-bold text-white">{stats.bookmarked}</p>
              </div>
              <BookmarkCheck className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-300" />
          <input
            type="text"
            placeholder="Search leave requests..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gradient-to-r from-white/10 to-purple-200/10 border border-white/20 rounded-2xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-md transition-all backdrop-blur-md hover:bg-white/20 focus:border-purple-400"
          />
        </div>
        <div className="flex gap-2 min-w-[300px]">
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'all' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'pending' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'approved' ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'rejected' ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="all" className="tab-trigger">
            <MessageSquare className="h-4 w-4 mr-2" /> All Requests
          </TabsTrigger>
          <TabsTrigger value="bookmarked" className="tab-trigger">
            <BookmarkCheck className="h-4 w-4 mr-2" /> Bookmarked
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {filteredRequests.length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="h-10 w-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">No Leave Requests Found</h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  {search || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No leave requests have been submitted yet.'
                  }
                </p>
                {(search || filter !== 'all') && (
                  <button 
                    onClick={() => { setSearch(''); setFilter('all'); }}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-6 py-3 shadow-lg hover:shadow-purple-500/25 transition-all duration-200 rounded-lg"
                  >
                    Clear Filters
                  </button>
                )}
              </CardContent>
            </Card>
            ) : (
              <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden shadow-lg">
                <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 px-6 py-4 border-b border-white/10">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-purple-400" />
                  Leave Requests ({filteredRequests.length})
                  </h3>
                </div>
                <Table>
                  <TableHeader className="bg-white/10">
                    <TableRow>
                    <TableHead className="text-purple-100 font-semibold">Student</TableHead>
                      <TableHead className="text-purple-100 font-semibold">Start Date</TableHead>
                      <TableHead className="text-purple-100 font-semibold">End Date</TableHead>
                      <TableHead className="text-purple-100 font-semibold">Type</TableHead>
                      <TableHead className="text-purple-100 font-semibold">Reason</TableHead>
                      <TableHead className="text-purple-100 font-semibold">Status</TableHead>
                      <TableHead className="text-purple-100 font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                  {filteredRequests.map((request, index) => (
                      <TableRow 
                        key={request.id} 
                        className={`hover:bg-white/10 transition-colors ${
                          index % 2 === 0 ? 'bg-white/5' : 'bg-white/2'
                        }`}
                      >
                      <TableCell className="text-purple-100 font-medium">
                        <div className="flex flex-col">
                          <span className="font-semibold">{request.studentName || 'N/A'}</span>
                          <span className="text-xs text-purple-300">{request.studentId}</span>
                        </div>
                      </TableCell>
                        <TableCell className="text-purple-100 font-medium">
                          {new Date(request.startDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-purple-100 font-medium">
                          {new Date(request.endDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-purple-100 capitalize">
                        <Badge className={`${getTypeColor(request.type)} font-medium`}>
                            {request.type}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-white max-w-xs truncate">
                          {request.reason}
                        </TableCell>
                        <TableCell>
                        <Badge className={`${getStatusColor(request.status)} font-medium flex items-center gap-1`}>
                          {getStatusIcon(request.status)}
                            {request.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                          <button 
                            className={`transition-colors p-2 rounded-lg ${bookmarkedRequests.includes(request.id) 
                              ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20' 
                              : 'text-purple-300 hover:text-white hover:bg-purple-500/20'
                            }`}
                            onClick={() => toggleBookmark(request.id)}
                            title={bookmarkedRequests.includes(request.id) ? 'Remove bookmark' : 'Add bookmark'}
                          >
                            {bookmarkedRequests.includes(request.id) ? (
                              <BookmarkCheck className="h-4 w-4" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </button>
                            {request.status === 'pending' && (
                              <>
                              <button 
                                className="text-green-400 hover:text-green-300 hover:bg-green-500/20 transition-colors p-2 rounded-lg"
                                  onClick={() => handleUpdateStatus(request.id, 'approved')}
                                  title="Approve Request"
                                >
                                  <Check className="h-4 w-4" />
                              </button>
                              <button 
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                                  onClick={() => handleUpdateStatus(request.id, 'rejected')}
                                  title="Reject Request"
                                >
                                  <X className="h-4 w-4" />
                              </button>
                              </>
                            )}
                            {(request.status === 'approved' || request.status === 'rejected') && (
                            <button 
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                                onClick={() => handleDeleteLeaveRequest(request.id)}
                                title="Delete Request"
                              >
                                <Trash2 className="h-4 w-4" />
                            </button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
        </TabsContent>

        <TabsContent value="bookmarked" className="space-y-6">
          {filteredRequests.length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookmarkCheck className="h-10 w-10 text-yellow-400" />
          </div>
                <h3 className="text-xl font-semibold text-white mb-3">No Bookmarked Requests</h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  Bookmark important leave requests to find them quickly later.
                </p>
        </CardContent>
      </Card>
          ) : (
            <div className="bg-gradient-to-br from-yellow-500/5 to-orange-500/5 rounded-xl border border-yellow-500/20 overflow-hidden shadow-lg">
              <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 px-6 py-4 border-b border-yellow-500/20">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  Bookmarked Requests ({filteredRequests.length})
                </h3>
              </div>
              <Table>
                <TableHeader className="bg-white/10">
                  <TableRow>
                    <TableHead className="text-purple-100 font-semibold">Student</TableHead>
                    <TableHead className="text-purple-100 font-semibold">Start Date</TableHead>
                    <TableHead className="text-purple-100 font-semibold">End Date</TableHead>
                    <TableHead className="text-purple-100 font-semibold">Type</TableHead>
                    <TableHead className="text-purple-100 font-semibold">Reason</TableHead>
                    <TableHead className="text-purple-100 font-semibold">Status</TableHead>
                    <TableHead className="text-purple-100 font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request, index) => (
                    <TableRow 
                      key={request.id} 
                      className={`hover:bg-yellow-500/10 transition-colors ${
                        index % 2 === 0 ? 'bg-yellow-500/5' : 'bg-yellow-500/2'
                      }`}
                    >
                      <TableCell className="text-purple-100 font-medium">
                        <div className="flex flex-col">
                          <span className="font-semibold">{request.studentName || 'N/A'}</span>
                          <span className="text-xs text-purple-300">{request.studentId}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-purple-100 font-medium">
                        {new Date(request.startDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-purple-100 font-medium">
                        {new Date(request.endDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-purple-100 capitalize">
                        <Badge className={`${getTypeColor(request.type)} font-medium`}>
                          {request.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-white max-w-xs truncate">
                        {request.reason}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={`${getStatusColor(request.status)} font-medium flex items-center gap-1`}>
                            {getStatusIcon(request.status)}
                            {request.status}
                          </Badge>
                          <Badge className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30 font-medium">
                            Bookmarked
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button 
                            className="text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20 transition-colors p-2 rounded-lg"
                            onClick={() => toggleBookmark(request.id)}
                            title="Remove bookmark"
                          >
                            <BookmarkCheck className="h-4 w-4" />
                          </button>
                          {request.status === 'pending' && (
                            <>
                              <button 
                                className="text-green-400 hover:text-green-300 hover:bg-green-500/20 transition-colors p-2 rounded-lg"
                                onClick={() => handleUpdateStatus(request.id, 'approved')}
                                title="Approve Request"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button 
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                                onClick={() => handleUpdateStatus(request.id, 'rejected')}
                                title="Reject Request"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {(request.status === 'approved' || request.status === 'rejected') && (
                            <button 
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                              onClick={() => handleDeleteLeaveRequest(request.id)}
                              title="Delete Request"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    
      {/* Create Leave Request Dialog - Redesigned */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg">
                <CalendarClock className="h-6 w-6 text-purple-400" />
              </div>
              Create New Leave Request
            </DialogTitle>
            <DialogDescription>
              Submit a leave request for approval. Please provide all required details.
            </DialogDescription>
          </DialogHeader>
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
              <div className="p-1 bg-red-500/20 rounded-full">
                <AlertTriangle className="h-4 w-4 text-red-400" />
              </div>
              <div>
                <h4 className="text-red-300 font-medium">Error</h4>
                <p className="text-red-200/80 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-8">
            {/* Date Selection Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-purple-400" />
                Leave Duration
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-purple-200 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-purple-400" />
                    Start Date
                  </label>
                  <input 
                    type="date"
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="w-full h-12 px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all duration-200 hover:border-white/30" 
                    value={newLeaveRequest.startDate}
                    onChange={(e) => {
                      setNewLeaveRequest({...newLeaveRequest, startDate: e.target.value});
                      setError('');
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-purple-200 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-purple-400" />
                    End Date
                  </label>
                  <input 
                    type="date"
                    min={newLeaveRequest.startDate}
                    className="w-full h-12 px-4 py-3 bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all duration-200 hover:border-white/30" 
                    value={newLeaveRequest.endDate}
                    onChange={(e) => {
                      setNewLeaveRequest({...newLeaveRequest, endDate: e.target.value});
                      setError('');
                    }}
                  />
                </div>
              </div>

              {calculateDuration() && (
                <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-xl p-4">
                  <div className="flex items-center justify-center gap-3">
                    <div className="p-2 bg-purple-500/20 rounded-full">
                      <Clock className="h-5 w-5 text-purple-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-purple-200 font-medium">
                        Total Duration: {calculateDuration()} day{calculateDuration() > 1 ? 's' : ''}
                      </p>
                      <p className="text-purple-300/70 text-sm mt-1">
                        From {format(new Date(newLeaveRequest.startDate), 'MMM dd')} to {format(new Date(newLeaveRequest.endDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Leave Type Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Star className="h-5 w-5 text-purple-400" />
                Leave Type
              </h3>
              <Select 
                value={newLeaveRequest.type} 
                onValueChange={(value) => setNewLeaveRequest({...newLeaveRequest, type: value})}
              >
                <SelectTrigger className="h-12 bg-white/10 border-2 border-white/20 text-white focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 hover:border-white/30">
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent className="bg-purple-900/95 backdrop-blur-xl border-purple-700/50">
                  <SelectItem value="personal" className="text-purple-200 hover:bg-purple-800/50 focus:bg-purple-800/50">
                    <div className="flex items-center gap-3 py-1">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-violet-400 to-purple-400"></div>
                      <div>
                        <p className="font-medium">Personal Leave</p>
                        <p className="text-xs text-purple-300/70">For personal matters</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="sick" className="text-purple-200 hover:bg-purple-800/50 focus:bg-purple-800/50">
                    <div className="flex items-center gap-3 py-1">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-pink-400 to-red-400"></div>
                      <div>
                        <p className="font-medium">Sick Leave</p>
                        <p className="text-xs text-purple-300/70">For health reasons</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="vacation" className="text-purple-200 hover:bg-purple-800/50 focus:bg-purple-800/50">
                    <div className="flex items-center gap-3 py-1">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"></div>
                      <div>
                        <p className="font-medium">Vacation Leave</p>
                        <p className="text-xs text-purple-300/70">For holidays and rest</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="other" className="text-purple-200 hover:bg-purple-800/50 focus:bg-purple-800/50">
                    <div className="flex items-center gap-3 py-1">
                      <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-400"></div>
                      <div>
                        <p className="font-medium">Other</p>
                        <p className="text-xs text-purple-300/70">Other reasons</p>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reason Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-purple-400" />
                Reason for Leave
              </h3>
              <div className="space-y-2">
                <Textarea 
                  className="min-h-[120px] bg-white/10 border-2 border-white/20 text-white placeholder-purple-300/70 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 resize-none rounded-xl hover:border-white/30 transition-all duration-200" 
                  placeholder="Please provide a detailed explanation for your leave request. Include any relevant information that will help with the approval process..."
                  value={newLeaveRequest.reason}
                  onChange={(e) => {
                    setNewLeaveRequest({...newLeaveRequest, reason: e.target.value});
                    setError('');
                  }}
                  maxLength={500}
                />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-purple-300/70">Provide clear and detailed reasoning</span>
                  <span className={`font-medium ${
                    newLeaveRequest.reason.length > 450 
                      ? 'text-amber-400' 
                      : newLeaveRequest.reason.length > 400 
                        ? 'text-yellow-400' 
                        : 'text-purple-400'
                  }`}>
                    {newLeaveRequest.reason.length}/500
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-6">
            <button
              onClick={() => {
                setShowCreateDialog(false);
                setError('');
                setNewLeaveRequest({
                  startDate: format(new Date(), 'yyyy-MM-dd'),
                  endDate: format(new Date(), 'yyyy-MM-dd'),
                  reason: '',
                  type: 'personal',
                  status: 'pending'
                });
              }}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreateLeaveRequest}
              disabled={!newLeaveRequest.reason.trim() || !newLeaveRequest.startDate || !newLeaveRequest.endDate}
              className="flex-1 sm:flex-none"
            >
              <Send className="h-4 w-4 mr-2" />
              Submit Request
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveRequestsTab;