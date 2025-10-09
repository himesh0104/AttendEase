import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from "@/components/ui/label";
import { Calendar } from "lucide-react";
import { AlertTriangle } from 'lucide-react';
import { Filter } from 'lucide-react'; 
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, Trash2, Edit, CalendarDays, BookOpen, Search, RefreshCw, MessageSquare, Bookmark, BookmarkCheck, Star, CalendarCheck, CalendarX, CalendarClock, AlertCircle } from 'lucide-react';
import { useStudent } from '@/contexts/StudentContext';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from 'date-fns';
import { Clock } from 'lucide-react';

const LeaveRequestsTab = () => {
  const { 
    leaveRequests, 
    leaveRequestsLoading, 
    createLeaveRequest, 
    deleteLeaveRequest, 
    updateLeaveRequest,
    fetchLeaveRequests,
    courses
  } = useStudent();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeView, setActiveView] = useState('all');
  const [bookmarkedRequests, setBookmarkedRequests] = useState([]);
  const [newLeaveRequest, setNewLeaveRequest] = useState({
    courseId: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    reason: '',
    type: 'personal',
    status: 'pending'
  });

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
    } catch (err) {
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
    if (!newLeaveRequest.courseId) return "Course is required";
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
      return;
    }

    try {
      await createLeaveRequest(newLeaveRequest);
      setShowCreateDialog(false);
      setNewLeaveRequest({
        courseId: '',
        startDate: format(new Date(), 'yyyy-MM-dd'),
        endDate: format(new Date(), 'yyyy-MM-dd'),
        reason: '',
        type: 'personal',
        status: 'pending'
      });
      setError('');
    } catch (error) {
      setError('Failed to create leave request. Please try again.');
      console.error('Error creating leave request:', error);
    }
  };

  const handleDeleteLeaveRequest = async (id) => {
    try {
      await deleteLeaveRequest(id);
    } catch (error) {
      console.error('Error deleting leave request:', error);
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
      case 'medical':
        return "bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30";
      case 'personal':
        return "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30";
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
                         courses.find(c => c.id === request.courseId)?.name?.toLowerCase().includes(search.toLowerCase()) ||
                         courses.find(c => c.id === request.courseId)?.code?.toLowerCase().includes(search.toLowerCase());
    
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

  if (leaveRequestsLoading && !hasLoaded) {
    return (
      <div className="space-y-8">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <Skeleton className="h-7 w-56" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-28 rounded-lg" />
            <Skeleton className="h-10 w-40 rounded-lg" />
          </div>
        </div>
  
        {/* Stats skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white/5 border-white/10 rounded-xl">
              <div className="p-4">
                <Skeleton className="h-8 w-12 mb-2" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
          ))}
        </div>
  
        {/* Table/list skeleton */}
        <div className="bg-white/5 border-white/10 rounded-xl overflow-hidden">
          <div className="border-b border-white/10 p-4">
            <Skeleton className="h-5 w-64" />
          </div>
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
              <Calendar className="h-6 w-6 text-white" />
            </div>
            Leave Requests
          </h2>
          <p className="text-purple-300 mt-2">
            Manage your leave requests and track their status
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleRefresh}
            disabled={leaveRequestsLoading}
            className="border-purple-500/30 text-purple-300 hover:bg-purple-500/20 hover:text-white transition-all duration-200 flex items-center gap-2 px-4 py-2 rounded-lg border"
          >
            <RefreshCw className={`h-4 w-4 ${leaveRequestsLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
              onClick={() => setShowCreateDialog(true)}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-6 py-3 shadow-lg hover:shadow-purple-500/25 transition-all duration-200 flex items-center gap-2 rounded-lg"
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
                    : 'You haven\'t submitted any leave requests yet.'
                  }
                </p>
                {(search || filter !== 'all') ? (
                  <button 
                    onClick={() => { setSearch(''); setFilter('all'); }}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-6 py-3 shadow-lg hover:shadow-purple-500/25 transition-all duration-200 rounded-lg"
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    onClick={() => setShowCreateDialog(true)}
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-6 py-3 shadow-lg hover:shadow-purple-500/25 transition-all duration-200 rounded-lg"
                  >
                    <Calendar className="mr-2 h-5 w-5" />
                    Create First Request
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
                    <TableHead className="text-purple-100 font-semibold">Course</TableHead>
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
                          <span className="font-semibold">
                            {courses.find(c => c.id === request.courseId)?.name || 'N/A'}
                          </span>
                          <span className="text-xs text-purple-300">
                            {courses.find(c => c.id === request.courseId)?.code}
                          </span>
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
                        <TableCell className="text-white text-sm max-w-xs truncate">{request.reason}</TableCell>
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
                          <button
                            className="text-purple-300 hover:text-white hover:bg-purple-500/20 transition-colors p-2 rounded-lg"
                              title="Edit"
            >
                              <Edit className="h-4 w-4" />
                          </button>
                          <button
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                              onClick={() => handleDeleteLeaveRequest(request.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                          </button>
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
                    <TableHead className="text-purple-100 font-semibold">Course</TableHead>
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
                          <span className="font-semibold">
                            {courses.find(c => c.id === request.courseId)?.name || 'N/A'}
                          </span>
                          <span className="text-xs text-purple-300">
                            {courses.find(c => c.id === request.courseId)?.code}
                          </span>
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
                      <TableCell className="text-white text-sm max-w-xs truncate">{request.reason}</TableCell>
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
                          <button
                            className="text-purple-300 hover:text-white hover:bg-purple-500/20 transition-colors p-2 rounded-lg"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                            onClick={() => handleDeleteLeaveRequest(request.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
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

      {/* Create Leave Request Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-purple-900/95 backdrop-blur-lg border-white/10 shadow-2xl text-white max-w-lg w-full">
          <DialogHeader className="border-b border-white/10 pb-4">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-purple-400" />
              New Leave Request
            </DialogTitle>
            <DialogDescription className="text-purple-200">
              Fill out the form below to submit a leave request for your faculty's approval.
            </DialogDescription>
          </DialogHeader>

          {/* Summary Card */}
          <div className="mb-4 p-4 rounded-lg bg-gradient-to-r from-purple-800/60 to-blue-800/60 border border-white/10 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-300" />
              <span className="font-semibold">{newLeaveRequest.startDate} → {newLeaveRequest.endDate}</span>
              <Badge className="ml-auto bg-purple-700/60 text-white">{calculateDuration() || 0} Day(s)</Badge>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-300" />
              <span className="font-medium">
                {courses.find(c => c.id === newLeaveRequest.courseId)?.name || 'No course selected'}
              </span>
              <span className="text-xs text-purple-200 ml-2">
                {courses.find(c => c.id === newLeaveRequest.courseId)?.code}
              </span>
              <span className="text-xs text-purple-300 ml-2">
                {courses.find(c => c.id === newLeaveRequest.courseId)?.faculty?.name}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-300" />
              <span className="capitalize font-medium">{newLeaveRequest.type}</span>
              <span className="ml-2 text-purple-200 truncate">{newLeaveRequest.reason || 'No reason provided'}</span>
            </div>
          </div>

          {error && (
            <Alert className="bg-red-900/50 border-red-500/50 text-red-200 my-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form className="py-4 grid gap-6" onSubmit={e => { e.preventDefault(); handleCreateLeaveRequest(); }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-purple-200 flex items-center gap-1"><Calendar className="h-4 w-4" /> Start Date</label>
                <Input type="date"
                  className="bg-white/10 border-white/20"
                  value={newLeaveRequest.startDate}
                  onChange={(e) => setNewLeaveRequest({...newLeaveRequest, startDate: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-purple-200 flex items-center gap-1"><Calendar className="h-4 w-4" /> End Date</label>
                <Input 
                  type="date"
                  className="bg-white/10 border-white/20"
                  value={newLeaveRequest.endDate}
                  onChange={(e) => setNewLeaveRequest({...newLeaveRequest, endDate: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-purple-200 flex items-center gap-1"><BookOpen className="h-4 w-4" /> Course</label>
              <Select
                value={newLeaveRequest.courseId}
                onValueChange={val => setNewLeaveRequest(prev => ({ ...prev, courseId: val }))}
                required
              >
                <SelectTrigger id="course" className="w-full bg-white/10 border-white/20 text-white">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {courses && courses.length > 0 ? courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      <div className="flex flex-col">
                        <span className="font-semibold">
                          {courses.find(c => c.id === course.id)?.name || 'N/A'}
                        </span>
                        <span className="text-xs text-purple-200">
                          {courses.find(c => c.id === course.id)?.code}
                        </span>
                      </div>
                    </SelectItem>
                  )) : (
                    <SelectItem value="no-courses" disabled>No courses available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-purple-200 flex items-center gap-1"><AlertTriangle className="h-4 w-4" /> Leave Type</label>
                <Select onValueChange={(value) => setNewLeaveRequest({...newLeaveRequest, type: value})} value={newLeaveRequest.type} required>
                  <SelectTrigger className="bg-white/10 border-white/20">
                    <SelectValue placeholder="Select leave type" />
                  </SelectTrigger>
                  <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                    <SelectItem value="personal" className="text-white hover:bg-purple-800">Personal</SelectItem>
                    <SelectItem value="medical" className="text-white hover:bg-purple-800">Medical</SelectItem>
                    <SelectItem value="other" className="text-white hover:bg-purple-800">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-purple-200 flex items-center gap-1"><AlertCircle className="h-4 w-4" /> Reason</label>
                <textarea
                  placeholder="Please provide a brief reason for your leave..."
                  className="bg-white/10 border-white/20 h-24"
                  value={newLeaveRequest.reason}
                  maxLength={200}
                  onChange={(e) => setNewLeaveRequest({...newLeaveRequest, reason: e.target.value})}
                  required
                />
                <div className="text-xs text-purple-300 text-right">{newLeaveRequest.reason.length}/200 characters</div>
              </div>
            </div>

            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-3">
              <div className='flex items-center gap-2'>
                <Clock className="h-5 w-5 text-purple-400"/>
                <span className='font-semibold'>Duration</span>
              </div>
              <Badge variant="secondary" className="text-base">
                {calculateDuration() || 0} Day(s)
              </Badge>
            </div>

            <DialogFooter className="border-t border-white/10 pt-4 flex flex-row gap-2 justify-end">
              <button onClick={() => setShowCreateDialog(false)} className="text-purple-100 hover:bg-white/10 hover:text-white px-6 py-2 rounded-lg transition-colors">Cancel</button>
              <button 
                type="submit"
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-purple-500/25 px-6 py-2 rounded-lg flex items-center gap-2"
              >
                <Send className="h-4 w-4" />
                Submit Request
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveRequestsTab;