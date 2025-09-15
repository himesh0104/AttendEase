import { useState } from 'react';
import { useStudent } from '../../contexts/StudentContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { XCircle,
  Filter,
  Download,
  Search,
  ChevronDown,
  Loader2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  CheckCircle,
  Calendar,
  AlertCircle,
  History,
  BarChart3,
  TrendingUp } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ITEMS_PER_PAGE = 10;

const ScanHistoryTab = () => {
  const { courses, scanHistory, loading, exportScanHistory } = useStudent();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'desc' });
  const [showExportMenu, setShowExportMenu] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
      </div>
    );
  }

  // Calculate summary statistics
  const summary = scanHistory.reduce((acc, record) => {
    acc.total++;
    acc[record.status.toLowerCase()]++;
    return acc;
  }, { total: 0, present: 0, absent: 0, late: 0 });

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'present':
        return 'text-green-400 bg-green-500/20';
      case 'absent':
        return 'text-red-400 bg-red-500/20';
      case 'late':
        return 'text-yellow-400 bg-yellow-500/20';
      default:
        return 'text-purple-400 bg-purple-500/20';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'present':
        return <CheckCircle className="h-4 w-4" />;
      case 'absent':
        return <XCircle className="h-4 w-4" />;
      case 'late':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Invalid Date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'Invalid Time';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Time';
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleExport = async (format) => {
    try {
      setExporting(true);
      const data = await exportScanHistory(format);
      const blob = new Blob([data], {
        type: format === 'csv' ? 'text/csv' : 'application/json'
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scan-history-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Scan history exported as ${format.toUpperCase()}`);
      setShowExportMenu(false);
    } catch (error) {
      toast.error('Failed to export scan history');
    } finally {
      setExporting(false);
    }
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const filteredHistory = scanHistory
    .filter(scan => {
      if (filter !== 'all' && scan.status.toLowerCase() !== filter) return false;
      if (selectedCourse !== 'all' && scan.courseId !== selectedCourse) return false;
      if (dateRange.start && new Date(scan.date) < new Date(dateRange.start)) return false;
      if (dateRange.end && new Date(scan.date) > new Date(dateRange.end)) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        scan.course?.code.toLowerCase().includes(query) ||
        scan.course?.name.toLowerCase().includes(query)
      );
    }
    return true;
    })
    .sort((a, b) => {
      if (sortConfig.key === 'timestamp') {
        return sortConfig.direction === 'asc'
          ? new Date(a.date) - new Date(b.date)
          : new Date(b.date) - new Date(a.date);
      }
      return sortConfig.direction === 'asc'
        ? a[sortConfig.key]?.localeCompare(b[sortConfig.key])
        : b[sortConfig.key]?.localeCompare(a[sortConfig.key]);
    });

  const totalPages = Math.ceil(filteredHistory.length / ITEMS_PER_PAGE);
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="space-y-6">
      <Tabs defaultValue="records">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="records" aria-label="Attendance Records Tab">Attendance Records</TabsTrigger>
          <TabsTrigger value="analytics" aria-label="Analytics Tab">Analytics</TabsTrigger>
          <TabsTrigger value="export" aria-label="Export Tab">Export</TabsTrigger>
        </TabsList>
        
        {/* Records Tab */}
        <TabsContent value="records">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <History className="h-6 w-6 text-purple-400" />
                Attendance History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="p-4 bg-gradient-to-br from-purple-600/20 to-blue-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-purple-200">Total Records</p>
                        <p className="text-2xl font-semibold text-white">{summary.total}</p>
                      </div>
                      <Calendar className="h-8 w-8 text-purple-400" />
                    </div>
                  </Card>
                  <Card className="p-4 bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-200">Present</p>
                        <p className="text-2xl font-semibold text-green-400">{summary.present}</p>
                      </div>
                      <CheckCircle className="h-8 w-8 text-green-400" />
                    </div>
                  </Card>
                  <Card className="p-4 bg-gradient-to-br from-red-600/20 to-rose-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-red-200">Absent</p>
                        <p className="text-2xl font-semibold text-red-400">{summary.absent}</p>
                      </div>
                      <XCircle className="h-8 w-8 text-red-400" />
                    </div>
                  </Card>
                  <Card className="p-4 bg-gradient-to-br from-yellow-600/20 to-amber-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-yellow-200">Late</p>
                        <p className="text-2xl font-semibold text-yellow-400">{summary.late}</p>
                      </div>
                      <AlertCircle className="h-8 w-8 text-yellow-400" />
                    </div>
                  </Card>
                </div>

                {/* Filters */}
                <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-900/80 to-blue-900/80 rounded-xl p-6 border border-white/10 shadow-md mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-purple-400" />
                    Filter Records
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* Status Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="status-filter">Filter by Status</label>
                      <select
                        id="status-filter"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      >
                        <option value="all">All Status</option>
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                      </select>
                    </div>
                    {/* Course Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="course-filter">Filter by Course</label>
                      <select
                        id="course-filter"
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      >
                        <option value="all">All Courses</option>
                        {courses?.map(course => (
                          <option key={course.id} value={course.id}>
                            {course.code} - {course.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Search Filter */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="search-filter">Search</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-purple-400" />
                        <input
                          id="search-filter"
                          type="text"
                          placeholder="Search by course..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full h-12 pl-10 pr-3 bg-white/10 border-white/20 text-white rounded-lg focus:border-purple-400 focus:ring-purple-400/20"
                        />
                      </div>
                    </div>
                    {/* Date Range */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="start-date">Start Date</label>
                      <input
                        id="start-date"
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      />
                    </div>
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="end-date">End Date</label>
                      <input
                        id="end-date"
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        className="w-full h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                      />
                    </div>
                  </div>
                </div>

                {/* Export Buttons */}
                <div className="flex gap-4 items-center">
                  <Button onClick={() => handleExport('csv')} disabled={exporting} className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-4 py-2 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none" aria-label="Export as CSV">
                    {exporting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                    )}
                    {exporting ? 'Exporting...' : 'Export as CSV'}
                  </Button>
                  <Button onClick={() => handleExport('pdf')} disabled={exporting} className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold px-4 py-2 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none" aria-label="Export as PDF">
                    {exporting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4 mr-2" />
                    )}
                    {exporting ? 'Exporting...' : 'Export as PDF'}
                  </Button>
                </div>

                {/* Scan history list */}
                <div className="space-y-4">
                  {filteredHistory.length > 0 ? (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="text-left text-purple-200 border-b border-white/10">
                              <th className="pb-3">
                                <button
                                  className="flex items-center gap-1 hover:text-white transition-colors"
                                  onClick={() => handleSort('timestamp')}
                                >
                                  Date/Time
                                  <ArrowUpDown className="h-4 w-4" />
                                </button>
                              </th>
                              <th className="pb-3">
                                <button
                                  className="flex items-center gap-1 hover:text-white transition-colors"
                                  onClick={() => handleSort('course')}
                                >
                                  Course
                                  <ArrowUpDown className="h-4 w-4" />
                                </button>
                              </th>
                              <th className="pb-3">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {paginatedHistory.map(scan => {
                              const course = courses.find(c => c.id === scan.courseId);
                              const cls = scan.classContext;
                              return (
                                <tr key={scan.id} className="border-b border-white/10 hover:bg-white/5 transition-colors">
                                  <td className="py-4">
                                    <div className="flex flex-col">
                                      <span className="text-white font-medium">{formatDate(scan.date)}</span>
                                      <span className="text-sm text-purple-200">{formatTime(scan.date)}</span>
                                    </div>
                                  </td>
                                  <td className="py-4">
                                    <span className="text-white">
                                      {cls?.name ? `${cls.name}${course?.name ? ` (${course.name})` : ''}` : `${course?.code} - ${course?.name}`}
                                    </span>
                                  </td>
                                  <td className="py-4">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(scan.status)}`}>
                                      {getStatusIcon(scan.status)}
                                      <span className="ml-1">
                                        {scan.status.charAt(0).toUpperCase() + scan.status.slice(1)}
                                      </span>
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                          <div className="text-sm text-purple-200">
                            Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredHistory.length)} of {filteredHistory.length} records
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                              disabled={currentPage === 1}
                              className="text-purple-200 hover:text-white hover:bg-white/10"
                            >
                              <ChevronLeft className="h-4 w-4" />
                              Previous
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                              disabled={currentPage === totalPages}
                              className="text-purple-200 hover:text-white hover:bg-white/10"
                            >
                              Next
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <Card className="p-8 bg-gradient-to-br from-purple-800/20 to-blue-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                      <div className="text-center">
                        <History className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-white mb-2">
                          No Attendance Records Found
                        </h3>
                        <p className="text-purple-200">
                          {filter === 'all'
                            ? "You don't have any attendance records yet."
                            : `No ${filter} attendance records found.`}
                        </p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-purple-400" />
                Attendance Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <TrendingUp className="h-8 w-8 text-green-400 mx-auto mb-2" />
                    <p className="text-sm text-green-200">Attendance Rate</p>
                    <p className="text-3xl font-bold text-green-400">
                      {summary.total > 0 ? Math.round((summary.present / summary.total) * 100) : 0}%
                    </p>
                  </div>
                </Card>
                <Card className="p-6 bg-gradient-to-br from-blue-600/20 to-cyan-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <Calendar className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-sm text-blue-200">Total Classes</p>
                    <p className="text-3xl font-bold text-blue-400">{summary.total}</p>
                  </div>
                </Card>
                <Card className="p-6 bg-gradient-to-br from-purple-600/20 to-violet-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-sm text-purple-200">Present Days</p>
                    <p className="text-3xl font-bold text-purple-400">{summary.present}</p>
                  </div>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Export Tab */}
        <TabsContent value="export">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Download className="h-6 w-6 text-purple-400" />
                Export Data
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <p className="text-purple-200">Export your attendance records in various formats for analysis and record keeping.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button 
                    onClick={() => handleExport('csv')} 
                    disabled={exporting} 
                    className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold p-6 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none h-auto"
                  >
                    <div className="text-center">
                      <FileSpreadsheet className="h-8 w-8 mx-auto mb-2" />
                      <div className="text-lg font-semibold">CSV Export</div>
                      <div className="text-sm opacity-90">Spreadsheet format</div>
                    </div>
                  </Button>
                  <Button 
                    onClick={() => handleExport('pdf')} 
                    disabled={exporting} 
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold p-6 shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none h-auto"
                  >
                    <div className="text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2" />
                      <div className="text-lg font-semibold">PDF Export</div>
                      <div className="text-sm opacity-90">Document format</div>
                    </div>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ScanHistoryTab; 