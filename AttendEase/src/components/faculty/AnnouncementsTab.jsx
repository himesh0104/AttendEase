import { useState } from 'react';
import {Card, CardContent} from "@/components/ui/card";
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {Bell, Send, Trash2, Edit, Plus, Users, Info, RefreshCw, Search, Filter, MessageSquare, Bookmark, BookmarkCheck, Star, Download, Loader2} from 'lucide-react';
import { useFaculty } from '@/contexts/FacultyContext';
import { toast } from 'react-hot-toast';

const AnnouncementsTab = () => {
  const { 
    announcements, 
    announcementsLoading, 
    classes, 
    createAnnouncement, 
    deleteAnnouncement,
    fetchAnnouncements 
  } = useFaculty();
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeView, setActiveView] = useState('all');
  const [bookmarkedAnnouncements, setBookmarkedAnnouncements] = useState([]);
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    message: '',
    classId: '',
    priority: 'normal'
  });
  const [exporting, setExporting] = useState(false);

  const handleCreateAnnouncement = async () => {
    try {
      await createAnnouncement(newAnnouncement);
      setShowCreateDialog(false);
      setNewAnnouncement({
        title: '',
        message: '',
        classId: '',
        priority: 'normal'
      });
      toast.success('Announcement created successfully');
    } catch (error) {
      toast.error('Error creating announcement');
      console.error('Error creating announcement:', error);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await deleteAnnouncement(id);
      toast.success('Announcement deleted');
    } catch (error) {
      toast.error('Error deleting announcement');
      console.error('Error deleting announcement:', error);
    }
  };

  const handleRefreshAnnouncements = async () => {
    try {
      await fetchAnnouncements();
      toast.success('Announcements refreshed');
    } catch (error) {
      toast.error('Error refreshing announcements');
      console.error('Error refreshing announcements:', error);
    }
  };

  const toggleBookmark = (announcementId) => {
    setBookmarkedAnnouncements(prev => 
      prev.includes(announcementId) 
        ? prev.filter(id => id !== announcementId)
        : [...prev, announcementId]
    );
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-400" />;
      case 'medium':
        return <Info className="h-4 w-4 text-amber-400" />;
      default:
        return <Info className="h-4 w-4 text-blue-400" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30';
      case 'medium':
        return 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30';
      default:
        return 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30';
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
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  // Filter and search logic
  const filteredAnnouncements = announcements?.filter(announcement => {
    if (!announcement || !announcement.id) return false;
    
    const matchesSearch = announcement.title?.toLowerCase().includes(search.toLowerCase()) || 
                         announcement.message?.toLowerCase().includes(search.toLowerCase()) ||
                         classes.find(c => c.id === announcement.courseId)?.code?.toLowerCase().includes(search.toLowerCase()) ||
                         classes.find(c => c.id === announcement.courseId)?.name?.toLowerCase().includes(search.toLowerCase());
    
    const isBookmarked = bookmarkedAnnouncements.includes(announcement.id);
    
    if (activeView === 'bookmarked') return isBookmarked && matchesSearch;
    if (filter === 'all') return matchesSearch;
    if (filter === 'high') return announcement.priority === 'high' && matchesSearch;
    if (filter === 'medium') return announcement.priority === 'medium' && matchesSearch;
    if (filter === 'low') return announcement.priority === 'low' && matchesSearch;
    
    return matchesSearch;
  }) || [];

  const stats = {
    total: announcements?.filter(a => a && a.id).length || 0,
    high: announcements?.filter(a => a && a.id && a.priority === 'high').length || 0,
    bookmarked: bookmarkedAnnouncements.length,
    thisWeek: announcements?.filter(a => {
      if (!a || !a.id) return false;
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(a.createdAt) > weekAgo;
    }).length || 0
  };

  // Export Announcements (CSV/JSON)
  const handleExport = async (format) => {
    try {
      setExporting(true);
      if (!announcements || announcements.length === 0) {
        toast.error('No announcements to export');
        return;
      }
      let dataStr = '';
      let mimeType = '';
      let fileExt = '';
      if (format === 'csv') {
        // CSV header
        const header = ['ID', 'Title', 'Message', 'Class', 'Priority', 'Created At'];
        const rows = announcements.map(a => [
          a.id,
          '"' + (a.title || '').replace(/"/g, '""') + '"',
          '"' + (a.message || '').replace(/"/g, '""') + '"',
          classes.find(c => c.id === a.courseId)?.code || 'All Classes',
          a.priority,
          a.createdAt
        ]);
        dataStr = [header, ...rows].map(r => r.join(',')).join('\n');
        mimeType = 'text/csv';
        fileExt = 'csv';
      } else {
        dataStr = JSON.stringify(announcements, null, 2);
        mimeType = 'application/json';
        fileExt = 'json';
      }
      const blob = new Blob([dataStr], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `announcements-${new Date().toISOString().split('T')[0]}.${fileExt}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Announcements exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export announcements');
    } finally {
      setExporting(false);
    }
  };

  if (announcementsLoading) {
    return (
      <div className="space-y-8">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-2">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-12 w-36 rounded-lg" />
            <Skeleton className="h-12 w-44 rounded-lg" />
            <Skeleton className="h-12 w-36 rounded-lg" />
            <Skeleton className="h-12 w-40 rounded-lg" />
          </div>
        </div>
  
        {/* Stats skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white/5 border-white/10 rounded-xl">
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-7 w-12" />
                  </div>
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
  
        {/* List skeletons */}
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white/5 border-white/10 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-56" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <div className="flex gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <Skeleton className="h-9 w-9 rounded-lg" />
                  <Skeleton className="h-9 w-9 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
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
              <Bell className="h-6 w-6 text-white" />
            </div>
            Announcements
          </h2>
          <p className="text-purple-300 mt-2">
            Communicate important updates with your students
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleRefreshAnnouncements}
            disabled={announcementsLoading || exporting}
            className="h-12 min-w-[140px] bg-gradient-to-r from-purple-500 to-purple-700 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-purple-600 transition-all focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
            aria-label="Refresh Announcements"
          >
            {announcementsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Refresh
          </button>
          <button 
            onClick={() => setShowCreateDialog(true)}
            className="h-12 min-w-[180px] bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
            aria-label="Create New Announcement"
          >
            <Plus className="h-5 w-5" />
            New Announcement
          </button>
          <button
            onClick={() => handleExport('csv')}
            disabled={exporting || announcementsLoading}
            className="h-12 min-w-[140px] bg-gradient-to-r from-green-500 to-blue-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-blue-600 transition-all focus-visible:ring-2 focus-visible:ring-green-400 focus:outline-none disabled:opacity-50"
            aria-label="Export Announcements as CSV"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export CSV
          </button>
          <button
            onClick={() => handleExport('json')}
            disabled={exporting || announcementsLoading}
            className="h-12 min-w-[140px] bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold px-6 rounded-lg flex items-center gap-2 shadow-md hover:bg-purple-600 transition-all focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none disabled:opacity-50"
            aria-label="Export Announcements as JSON"
          >
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Export JSON
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-purple-500/10 to-purple-600/10 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm">Total Announcements</p>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
              </div>
              <Bell className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-r from-red-500/10 to-red-600/10 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-300 text-sm">High Priority</p>
                <p className="text-2xl font-bold text-white">{stats.high}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-300 text-sm">This Week</p>
                <p className="text-2xl font-bold text-white">{stats.thisWeek}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-500/10 to-green-600/10 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-300 text-sm">Active Classes</p>
                <p className="text-2xl font-bold text-white">{classes.length}</p>
              </div>
              <Users className="h-8 w-8 text-green-400" />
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
            placeholder="Search announcements..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gradient-to-r from-white/10 to-purple-200/10 border border-white/20 rounded-2xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/40 shadow-md transition-all backdrop-blur-md hover:bg-white/20 focus:border-purple-400"
          />
        </div>
        <div className="flex gap-2 min-w-[200px]">
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'all' ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'high' ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('high')}
          >
            High
          </button>
          <button
            className={`rounded-xl px-4 py-2 font-semibold ${filter === 'medium' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' : 'border-white/20 text-purple-200 border'}`}
            onClick={() => setFilter('medium')}
          >
            Medium
          </button>
        </div>
      </div>

      {/* View Tabs */}
      <Tabs value={activeView} onValueChange={setActiveView} className="w-full">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="all" className="tab-trigger">
            <MessageSquare className="h-4 w-4 mr-2" /> All Announcements
          </TabsTrigger>
          <TabsTrigger value="bookmarked" className="tab-trigger">
            <BookmarkCheck className="h-4 w-4 mr-2" /> Bookmarked
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {filteredAnnouncements.length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Bell className="h-10 w-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">No Announcements Yet</h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  {search || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Start communicating with your students by creating your first announcement. Keep them informed about important updates, schedule changes, and course materials.'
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
                    <Plus className="mr-2 h-5 w-5" />
                    Create First Announcement
                  </button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAnnouncements.map((announcement) => (
                <Card 
                  key={announcement.id} 
                  className="bg-gradient-to-br from-white/5 to-purple-200/5 border border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 hover:bg-white/10 backdrop-blur-md"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-lg">
                            {getPriorityIcon(announcement.priority)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-white">{announcement.title}</h3>
                              <Badge className={`${getPriorityColor(announcement.priority)} font-medium`}>
                                {announcement.priority}
                              </Badge>
                            </div>
                            <p className="text-purple-200 leading-relaxed">{announcement.message}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-purple-300">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>
                              {classes.find(c => c.id === announcement.courseId)?.code || 'All Classes'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{formatDate(announcement.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 lg:flex-col">
                        <button 
                          className={`transition-colors p-2 rounded-lg ${bookmarkedAnnouncements.includes(announcement.id) 
                            ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20' 
                            : 'text-purple-300 hover:text-white hover:bg-purple-500/20'
                          }`}
                          onClick={() => toggleBookmark(announcement.id)}
                          title={bookmarkedAnnouncements.includes(announcement.id) ? 'Remove bookmark' : 'Add bookmark'}
                        >
                          {bookmarkedAnnouncements.includes(announcement.id) ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                        <button 
                          className="text-purple-300 hover:text-white hover:bg-purple-500/20 transition-colors p-2 rounded-lg"
                          title="Edit Announcement"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                          onClick={() => handleDeleteAnnouncement(announcement.id)}
                          title="Delete Announcement"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bookmarked" className="space-y-6">
          {filteredAnnouncements.length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookmarkCheck className="h-10 w-10 text-yellow-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">No Bookmarked Announcements</h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  Bookmark important announcements to find them quickly later.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredAnnouncements.map((announcement) => (
                <Card 
                  key={announcement.id} 
                  className="bg-gradient-to-br from-yellow-500/5 to-orange-500/5 border border-yellow-500/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:bg-yellow-500/10 backdrop-blur-md"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg">
                            <Star className="h-4 w-4 text-yellow-400" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-white">{announcement.title}</h3>
                              <Badge className={`${getPriorityColor(announcement.priority)} font-medium`}>
                                {announcement.priority}
                              </Badge>
                              <Badge className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30 font-medium">
                                Bookmarked
                              </Badge>
                            </div>
                            <p className="text-purple-200 leading-relaxed">{announcement.message}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-purple-300">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>
                              {classes.find(c => c.id === announcement.courseId)?.code || 'All Classes'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{formatDate(announcement.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 lg:flex-col">
                        <button 
                          className="text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20 transition-colors p-2 rounded-lg"
                          onClick={() => toggleBookmark(announcement.id)}
                          title="Remove bookmark"
                        >
                          <BookmarkCheck className="h-4 w-4" />
                        </button>
                        <button 
                          className="text-purple-300 hover:text-white hover:bg-purple-500/20 transition-colors p-2 rounded-lg"
                          title="Edit Announcement"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors p-2 rounded-lg"
                          onClick={() => handleDeleteAnnouncement(announcement.id)}
                          title="Delete Announcement"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Announcement Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-purple-900/95 backdrop-blur-lg border-white/10 shadow-2xl max-w-2xl">
          <DialogHeader className="border-b border-white/10 pb-4">
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
                <Bell className="h-5 w-5 text-white" />
              </div>
              Create New Announcement
            </DialogTitle>
            <DialogDescription className="text-purple-200 text-base">
              Share important information with your students. Choose the target audience and set the appropriate priority level.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-purple-100 text-sm font-medium mb-2 block">Title *</label>
                <Input 
                  className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20 h-12" 
                  placeholder="Enter announcement title"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                />
              </div>
              
              <div>
                <label className="text-purple-100 text-sm font-medium mb-2 block">Priority</label>
                <Select 
                  value={newAnnouncement.priority} 
                  onValueChange={(value) => setNewAnnouncement({...newAnnouncement, priority: value})}
                >
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400 focus:ring-purple-400/20 h-12">
                    <SelectValue placeholder="Select Priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                    <SelectItem value="low" className="text-blue-300 hover:bg-purple-800">Low</SelectItem>
                    <SelectItem value="normal" className="text-purple-300 hover:bg-purple-800">Normal</SelectItem>
                    <SelectItem value="high" className="text-red-300 hover:bg-purple-800">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <label className="text-purple-100 text-sm font-medium mb-2 block">Target Audience</label>
              <Select 
                value={newAnnouncement.classId} 
                onValueChange={(value) => setNewAnnouncement({...newAnnouncement, classId: value})}
              >
                <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400 focus:ring-purple-400/20 h-12">
                  <SelectValue placeholder="Select Target Audience" />
                </SelectTrigger>
                <SelectContent className="bg-purple-900/95 backdrop-blur-lg border-purple-700">
                  <SelectItem value="all" className="text-white hover:bg-purple-800">All Students</SelectItem>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id.toString()} className="text-white hover:bg-purple-800">
                      {cls.code} - {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-purple-100 text-sm font-medium mb-2 block">Message *</label>
              <Textarea 
                className="bg-white/10 border-white/20 text-white placeholder-purple-300 focus:border-purple-400 focus:ring-purple-400/20 h-32 resize-none" 
                placeholder="Enter your announcement message. Be clear and concise to ensure students understand the information."
                value={newAnnouncement.message}
                onChange={(e) => setNewAnnouncement({...newAnnouncement, message: e.target.value})}
              />
              <p className="text-purple-400 text-xs mt-1">
                {newAnnouncement.message.length}/500 characters
              </p>
            </div>
          </div>
          
          <DialogFooter className="border-t border-white/10 pt-4">
            <button 
              onClick={() => setShowCreateDialog(false)}
              className="text-purple-100 hover:bg-white/10 hover:text-white px-6 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleCreateAnnouncement}
              disabled={!newAnnouncement.title.trim() || !newAnnouncement.message.trim()}
              className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-200 px-6 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
              Send Announcement
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnnouncementsTab;
import { Clock } from 'lucide-react';
import { AlertTriangle } from 'lucide-react';
import { Calendar } from 'lucide-react';