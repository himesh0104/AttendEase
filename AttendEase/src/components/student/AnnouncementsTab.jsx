import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from 'lucide-react'; 
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Tag, Search, Filter, Info, RefreshCw, Star, MessageSquare, Bookmark, BookmarkCheck, AlertTriangle, User, Clock } from 'lucide-react';
import { useStudent } from '@/contexts/StudentContext';
import { format } from 'date-fns';
import { studentService } from '@/services/api';
import { Skeleton, SkeletonText, SkeletonCardGrid } from "@/components/ui/skeleton";

const AnnouncementsTab = () => {
  const { announcements, announcementsLoading, fetchAnnouncements } = useStudent();
  const [hasLoaded, setHasLoaded] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeView, setActiveView] = useState('all');
  const [bookmarking, setBookmarking] = useState({});

  useEffect(() => {
    if (!hasLoaded) {
      const loadData = async () => {
        try {
          setHasLoaded(true);
          await fetchAnnouncements();
        } catch (err) {
          console.error('Failed to load announcements:', err);
        }
      };
      loadData();
    }
  }, [fetchAnnouncements, hasLoaded]);

  const handleRefresh = async () => {
    try {
      await fetchAnnouncements();
    } catch (err) {
      console.error('Failed to refresh announcements:', err);
    }
  };

  const handleBookmark = async (announcement) => {
    setBookmarking(prev => ({ ...prev, [announcement.id]: true }));
    try {
      if (announcement.bookmarked) {
        await studentService.unbookmarkAnnouncement(announcement.id);
      } else {
        await studentService.bookmarkAnnouncement(announcement.id);
      }
      await fetchAnnouncements();
    } catch (err) {
      console.error('Failed to update bookmark:', err);
    } finally {
      setBookmarking(prev => ({ ...prev, [announcement.id]: false }));
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return "bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 border-red-500/30";
      case 'medium':
        return "bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30";
      default:
        return "bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-300 border-blue-500/30";
    }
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

  const filteredAnnouncements = announcements?.filter(announcement => {
    if (!announcement || !announcement.id) return false;
    
    const matchesSearch = announcement.title?.toLowerCase().includes(search.toLowerCase()) || 
                         announcement.content?.toLowerCase().includes(search.toLowerCase()) ||
                         announcement.facultyName?.toLowerCase().includes(search.toLowerCase()) ||
                         announcement.className?.toLowerCase().includes(search.toLowerCase());
    
    if (activeView === 'bookmarked') return announcement.bookmarked && matchesSearch;
    if (filter === 'all') return matchesSearch;
    if (filter === 'high') return announcement.priority === 'high' && matchesSearch;
    if (filter === 'medium') return announcement.priority === 'medium' && matchesSearch;
    if (filter === 'low') return announcement.priority === 'low' && matchesSearch;
    
    return matchesSearch;
  }) || [];

  const stats = {
    total: announcements?.filter(a => a && a.id).length || 0,
    high: announcements?.filter(a => a && a.id && a.priority === 'high').length || 0,
    bookmarked: announcements?.filter(a => a && a.id && a.bookmarked).length || 0,
    thisWeek: announcements?.filter(a => {
      if (!a || !a.id) return false;
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(a.createdAt) > weekAgo;
    }).length || 0
  };

  if (announcementsLoading && !hasLoaded) {
    return (
      <div className="space-y-8">
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-8 w-56" />
            </div>
            <Skeleton className="h-4 w-80 mt-3" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-28 rounded-lg" />
          </div>
        </div>

        {/* Stats skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <Card key={i} className="bg-gradient-to-br from-white/5 to-purple-200/5 border border-white/10 shadow-xl">
              <CardContent className="p-6">
                <Skeleton className="h-8 w-12 mb-2" />
                <Skeleton className="h-4 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* List skeletons */}
        <SkeletonCardGrid count={6} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl shadow-lg">
              <Bell className="h-7 w-7 text-white" />
            </div>
            Announcements
          </h2>
          <p className="text-purple-300 mt-3 text-lg">
            Stay updated with important information from your faculty
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleRefresh}
            className="bg-white/10 hover:bg-white/20 border-white/20 hover:border-white/30 text-white"
            title="Refresh announcements"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-purple-900/70 to-purple-800/70 border border-purple-500/30 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">{stats.total}</div>
            <div className="text-purple-300 text-sm font-medium">Total Announcements</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-900/70 to-red-800/70 border border-red-500/30 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">{stats.high}</div>
            <div className="text-red-300 text-sm font-medium">High Priority</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-900/70 to-blue-800/70 border border-blue-500/30 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">{stats.bookmarked}</div>
            <div className="text-blue-300 text-sm font-medium">Bookmarked</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-900/70 to-green-800/70 border border-green-500/30 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-white mb-2">{stats.thisWeek}</div>
            <div className="text-green-300 text-sm font-medium">This Week</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-300" />
          <input
            type="text"
            placeholder="Search announcements by title, content, or faculty..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white placeholder-purple-300/70 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400/50 backdrop-blur-sm hover:border-white/30 transition-all duration-200"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-6 py-4 bg-white/10 border-2 border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-purple-400/50 backdrop-blur-sm hover:border-white/30 transition-all duration-200 min-w-[160px]"
          >
            <option value="all" className="bg-purple-900">All Priorities</option>
            <option value="high" className="bg-purple-900">High Priority</option>
            <option value="medium" className="bg-purple-900">Medium Priority</option>
            <option value="low" className="bg-purple-900">Low Priority</option>
          </select>
        </div>
      </div>

      {/* View Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">
            <MessageSquare className="h-4 w-4 mr-2" /> All Announcements
          </TabsTrigger>
          <TabsTrigger value="bookmarked">
            <BookmarkCheck className="h-4 w-4 mr-2" /> Bookmarked
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {filteredAnnouncements.length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Bell className="h-10 w-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">No Announcements Found</h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  {search || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Your faculty hasn\'t posted any announcements yet.'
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
            <div className="space-y-4">
              {filteredAnnouncements.map((announcement) => (
                <Card 
                  key={announcement.id} 
                  className="bg-gradient-to-br from-white/5 to-purple-200/5 border border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 hover:bg-white/10 backdrop-blur-md"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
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
                            <p className="text-purple-200 leading-relaxed">{announcement.content}</p>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 text-sm text-purple-300">
                          <div className="flex items-center gap-2">
                            <User  className="h-4 w-4" />
                            <span>{announcement.facultyName || 'Faculty'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4" />
                            <span>{announcement.className || 'General'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{formatDate(announcement.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 lg:flex-col">
                        <button 
                          className={`transition-colors p-2 rounded-lg ${announcement.bookmarked 
                            ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/20' 
                            : 'text-purple-300 hover:text-white hover:bg-purple-500/20'
                          }`}
                          onClick={() => handleBookmark(announcement)}
                          disabled={bookmarking[announcement.id]}
                          title={announcement.bookmarked ? 'Remove bookmark' : 'Add bookmark'}
                        >
                          {announcement.bookmarked ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bookmarked">
          {announcements?.filter(a => a?.bookmarked).length === 0 ? (
            <Card className="bg-white/5 backdrop-blur-lg border-white/10 shadow-xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BookmarkCheck className="h-10 w-10 text-yellow-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  No Bookmarked Announcements
                </h3>
                <p className="text-purple-300 mb-6 max-w-md mx-auto">
                  Bookmark important announcements to find them quickly later.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {announcements
                ?.filter(a => a?.bookmarked)
                .map((announcement) => (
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
                                <h3 className="text-lg font-semibold text-white">
                                  {announcement.title}
                                </h3>
                                <Badge
                                  className={`${getPriorityColor(
                                    announcement.priority
                                  )} font-medium`}
                                >
                                  {announcement.priority}
                                </Badge>
                                <Badge className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-300 border-yellow-500/30 font-medium">
                                  Bookmarked
                                </Badge>
                              </div>
                              <p className="text-purple-200 leading-relaxed">
                                {announcement.content}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-purple-300">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              <span>{announcement.facultyName || 'Faculty'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Tag className="h-4 w-4" />
                              <span>{announcement.className || 'General'}</span>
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
                            onClick={() => handleBookmark(announcement)}
                            disabled={bookmarking[announcement.id]}
                            title="Remove bookmark"
                          >
                            <BookmarkCheck className="h-4 w-4" />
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
    </div>
  );
};

export default AnnouncementsTab;
