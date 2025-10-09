import { useState, useEffect } from 'react';
import { facultyService } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Filter, TrendingUp, FileSpreadsheet, Download, Loader2, BarChart3, QrCode, BookOpen, AlertTriangle, Clock, Calendar } from 'lucide-react'; // Consolidated imports
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Line } from 'react-chartjs-2';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import ChartJS from 'chart.js/auto';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const ClassHistoryTab = () => {
  const [classHistory, setClassHistory] = useState([]);
  const [qrSessions, setQrSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewType, setViewType] = useState('week'); // 'week' or 'month'
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [filterType, setFilterType] = useState('all'); // 'all', 'classes', 'qr'

  useEffect(() => {
    fetchClassHistory();
  }, [selectedPeriod, viewType]);

  const fetchClassHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        viewType,
        period: selectedPeriod || new Date().toISOString().split('T')[0]
      };

      const response = await facultyService.getClassHistory(params);
      const data = response?.data || response;
      const isSuccess = response?.success !== false; // treat missing flag as success
      if (isSuccess) {
        setClassHistory(data.classHistory || data.classes || data.records || []);
        setQrSessions(data.qrSessions || data.qr || []);
      } else {
        setError(response.message || 'Failed to fetch class history');
      }
    } catch (err) {
      setError('Failed to fetch class history');
      console.error('Error fetching class history:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportHistory = async (format = 'csv') => {
    try {
      setLoading(true);
      const params = {
        format,
        viewType,
        period: selectedPeriod || new Date().toISOString().split('T')[0],
        filterType
      };

      const blob = await facultyService.exportClassHistory(params);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `class-history-${viewType}-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error('Failed to export history');
      console.error('Export error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStats = () => {
    const totalClasses = classHistory.length;
    const totalQRSessions = qrSessions.length;
    const totalActivities = totalClasses + totalQRSessions;

    return {
      totalClasses,
      totalQRSessions,
      totalActivities
    };
  };

  const getWeeklyData = () => {
    const weeklyData = {};
    
    // Process class history
    classHistory.forEach(record => {
      const date = new Date(record.createdAt);
      if (isNaN(date)) return; // skip invalid dates
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      if (isNaN(weekStart)) return;
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { classes: 0, qr: 0 };
      }
      weeklyData[weekKey].classes++;
    });

    // Process QR sessions
    qrSessions.forEach(record => {
      const date = new Date(record.createdAt);
      if (isNaN(date)) return;
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      if (isNaN(weekStart)) return;
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { classes: 0, qr: 0 };
      }
      weeklyData[weekKey].qr++;
    });

    const sortedWeeks = Object.keys(weeklyData).sort();
    return {
      labels: sortedWeeks.map(week => {
        const d = new Date(week);
        return !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : week;
      }),
      datasets: [{
        label: 'Classes Created',
        data: sortedWeeks.map(week => weeklyData[week].classes),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.1
      }, {
        label: 'QR Sessions',
        data: sortedWeeks.map(week => weeklyData[week].qr),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.1
      }]
    };
  };

  const getMonthlyData = () => {
    const monthlyData = {};
    
    // Process all records by month
    [...classHistory, ...qrSessions].forEach(record => {
      const date = new Date(record.createdAt || record.scheduledDate);
      if (isNaN(date)) return;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { classes: 0, qr: 0 };
      }
      
      if (classHistory.some(c => c.id === record.id)) {
        monthlyData[monthKey].classes++;
      } else {
        monthlyData[monthKey].qr++;
      }
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    return {
      labels: sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        const d = new Date(parseInt(year), parseInt(monthNum) - 1);
        return !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : month;
      }),
      datasets: [{
        label: 'Classes Created',
        data: sortedMonths.map(month => monthlyData[month].classes),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.1
      }, {
        label: 'QR Sessions',
        data: sortedMonths.map(month => monthlyData[month].qr),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.1
      }]
    };
  };

  const getFilteredData = () => {
    switch (filterType) {
      case 'classes':
        return classHistory;
      case 'qr':
        return qrSessions;
      default:
        return [...classHistory, ...qrSessions].sort((a, b) => 
          new Date(b.createdAt || b.scheduledDate) - new Date(a.createdAt || a.scheduledDate)
        );
    }
  };

  const getActivityType = (record) => {
    if (classHistory.some(c => c.id === record.id)) return 'class';
    return 'qr';
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'class':
        return <BookOpen className="h-4 w-4" />;
      case 'qr':
        return <QrCode className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'class':
        return 'bg-green-500';
      case 'qr':
        return 'bg-purple-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview">
        <TabsList className="bg-gradient-to-r from-purple-900/60 to-blue-900/60 p-2 rounded-xl border border-white/10 mb-8 shadow-lg backdrop-blur-sm">
          <TabsTrigger value="overview" aria-label="Overview Tab">Overview</TabsTrigger>
          <TabsTrigger value="details" aria-label="Details Tab">Detailed History</TabsTrigger>
          <TabsTrigger value="analytics" aria-label="Analytics Tab">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-purple-400" />
                Class History & Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-8">
                {error && (
                  <Alert className="bg-red-500/20 border-red-500/50 text-red-200">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Filters */}
                <div className="sticky top-0 z-10 bg-gradient-to-r from-purple-900/80 to-blue-900/80 rounded-xl p-6 border border-white/10 shadow-md mb-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Filter className="h-5 w-5 text-purple-400" />
                    Filter Records
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {/* View Type */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="view-type">View Type</label>
                      <Select value={viewType} onValueChange={setViewType}>
                        <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-purple-900 border-purple-700">
                          <SelectItem value="week" className="text-white">Weekly</SelectItem>
                          <SelectItem value="month" className="text-white">Monthly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Period */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="period">Period</label>
                      <Input
                        id="period"
                        type={viewType === 'week' ? 'week' : 'month'}
                        value={selectedPeriod}
                        onChange={(e) => setSelectedPeriod(e.target.value)}
                        className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20"
                        placeholder={`Select ${viewType}`}
                      />
                    </div>

                    {/* Filter Type */}
                    <div>
                      <label className="text-purple-200 text-sm font-medium mb-2 block" htmlFor="filter-type">Filter Type</label>
                      <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 focus:border-purple-400 focus:ring-purple-400/20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-purple-900 border-purple-700">
                          <SelectItem value="all" className="text-white">All Activities</SelectItem>
                          <SelectItem value="classes" className="text-white">Classes Created</SelectItem>
                          <SelectItem value="qr" className="text-white">QR Sessions</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Export Buttons */}
                    <div className="flex gap-2 col-span-2">
                      <Button
                        onClick={() => exportHistory('csv')}
                        disabled={loading}
                        className="w-28 h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-purple-400 focus:outline-none"
                        aria-label="Export as CSV"
                      >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                        Export CSV
                      </Button>
                      <Button
                        onClick={() => exportHistory('json')}
                        disabled={loading}
                        className="w-28 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white font-semibold shadow-lg rounded-lg focus-visible:ring-2 focus-visible:ring-blue-400 focus:outline-none"
                        aria-label="Export as JSON"
                      >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                        Export JSON
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Statistics Cards */}
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-xl">
                        <div className="text-center space-y-2">
                        <Skeleton className="h-8 w-8 mx-auto rounded-full" />
                        <Skeleton className="h-8 w-16 mx-auto" />
                        <Skeleton className="h-4 w-24 mx-auto" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {(() => {
                      const stats = getStats();
                      return (
                        <>
                          <Card className="p-6 bg-gradient-to-br from-green-600/20 to-emerald-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                            <div className="text-center">
                              <BookOpen className="h-8 w-8 text-green-400 mx-auto mb-2" />
                              <div className="text-3xl font-bold text-green-400">{stats.totalClasses}</div>
                              <div className="text-green-200 text-sm">Classes Created</div>
                            </div>
                          </Card>
                          <Card className="p-6 bg-gradient-to-br from-purple-600/20 to-violet-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                            <div className="text-center">
                              <QrCode className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                              <div className="text-3xl font-bold text-purple-400">{stats.totalQRSessions}</div>
                              <div className="text-purple-200 text-sm">QR Sessions</div>
                            </div>
                          </Card>
                          <Card className="p-6 bg-gradient-to-br from-orange-600/20 to-amber-600/20 backdrop-blur-sm border-white/10 shadow-lg">
                            <div className="text-center">
                              <TrendingUp className="h-8 w-8 text-orange-400 mx-auto mb-2" />
                              <div className="text-3xl font-bold text-orange-400">{stats.totalActivities}</div>
                              <div className="text-orange-200 text-sm">Total Activities</div>
                            </div>
                          </Card>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Calendar className="h-6 w-6 text-purple-400" />
                Detailed History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
            {loading ? (
  <div className="space-y-3">
    <Skeleton className="h-10 w-full rounded-md" />
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton key={i} className="h-8 w-full rounded-md" />
    ))}
  </div>
) : getFilteredData().length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-white/10">
                        <TableHead className="text-purple-200 font-semibold">Type</TableHead>
                        <TableHead className="text-purple-200 font-semibold">Name/Title</TableHead>
                        <TableHead className="text-purple-200 font-semibold">Date</TableHead>
                        <TableHead className="text-purple-200 font-semibold">Time</TableHead>
                        <TableHead className="text-purple-200 font-semibold">Status</TableHead>
                        <TableHead className="text-purple-200 font-semibold">Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getFilteredData().map((record, index) => {
                        const activityType = getActivityType(record);
                        return (
                          <TableRow key={index} className="border-white/10 hover:bg-white/5 transition-colors">
                            <TableCell>
                              <Badge className={`${getActivityColor(activityType)} text-white px-3 py-1 rounded-full text-xs font-medium`}>
                                {getActivityIcon(activityType)}
                                <span className="ml-1 capitalize">{activityType}</span>
                              </Badge>
                            </TableCell>
                            <TableCell className="text-white font-medium">
                              {activityType === 'class'
                                ? (record.name || record.title || record.className || 'N/A')
                                : activityType === 'qr'
                                  ? (record.subject || 'QR Session')
                                  : 'N/A'}
                            </TableCell>
                            <TableCell className="text-white">
                              {(record.createdAt && !isNaN(new Date(record.createdAt)))
                                ? new Date(record.createdAt).toLocaleDateString()
                                : 'N/A'}
                            </TableCell>
                            <TableCell className="text-white">
                              {(record.createdAt && !isNaN(new Date(record.createdAt)))
                                ? new Date(record.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                                : 'N/A'}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={record.status === 'active' ? 'default' : 'secondary'}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${record.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}
                              >
                                {record.status || 'completed'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-white">
                              {activityType === 'qr'
                                ? (typeof record.duration === 'number' ? `Duration: ${record.duration}min` : 'N/A')
                                : `Code: ${record.code || 'N/A'}`}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <Card className="p-8 bg-gradient-to-br from-purple-800/20 to-blue-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <AlertTriangle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No Activity History Found</h3>
                    <p className="text-purple-200">No activity history found for the selected period.</p>
                  </div>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card className="bg-gradient-to-br from-purple-800/60 to-blue-800/60 backdrop-blur-lg border-white/10 shadow-xl rounded-2xl">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-purple-400" />
                Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
            {loading ? (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="p-6 bg-white/5 border border-white/10 rounded-xl space-y-4">
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
    <div className="p-6 bg-white/5 border border-white/10 rounded-xl space-y-4">
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-64 w-full rounded-md" />
    </div>
  </div>
) : getFilteredData().length > 0 ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-purple-400" />
                      {viewType === 'week' ? 'Weekly' : 'Monthly'} Activity Trend
                    </h3>
                    <Card className="p-6 bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-sm border-white/10 shadow-lg">
                      <div className="h-80">
                        <Line 
                          data={viewType === 'week' ? getWeeklyData() : getMonthlyData()}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                labels: { 
                                  color: '#e2e8f0',
                                  font: { size: 14 }
                                }
                              }
                            },
                            scales: {
                              y: {
                                ticks: { 
                                  color: '#e2e8f0',
                                  font: { size: 12 }
                                },
                                grid: {
                                  color: 'rgba(255, 255, 255, 0.1)'
                                }
                              },
                              x: {
                                ticks: { 
                                  color: '#e2e8f0',
                                  font: { size: 12 }
                                },
                                grid: {
                                  color: 'rgba(255, 255, 255, 0.1)'
                                }
                              }
                            }
                          }}
                        />
                      </div>
                    </Card>
                  </div>
                </div>
              ) : (
                <Card className="p-8 bg-gradient-to-br from-purple-800/20 to-blue-800/20 backdrop-blur-sm border-white/10 shadow-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-white mb-2">No Analytics Data Available</h3>
                    <p className="text-purple-200">No data available for analytics.</p>
                  </div>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClassHistoryTab;