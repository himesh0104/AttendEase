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
      if (response.success) {
        setClassHistory(response.classHistory || []);
        setQrSessions(response.qrSessions || []);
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
      {error && (
        <Alert className="bg-red-500/20 border-red-500/50 text-red-200">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <Card className="bg-white/5 backdrop-blur-lg border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Class History & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4 items-end">
            {/* View Type */}
            <div className="flex flex-col flex-1 min-w-[200px]">
              <label className="text-purple-200 text-sm mb-2 block">View Type</label>
              <Select value={viewType} onValueChange={setViewType}>
                <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-purple-900 border-purple-700">
                  <SelectItem value="week" className="text-white">Weekly</SelectItem>
                  <SelectItem value="month" className="text-white">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Period */}
            <div className="flex flex-col flex-1 min-w-[200px]">
              <label className="text-purple-200 text-sm mb-2 block">Period</label>
              <Input
                type={viewType === 'week' ? 'week' : 'month'}
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full"
                placeholder={`Select ${viewType}`}
              />
            </div>

            {/* Filter Type */}
            <div className="flex flex-col flex-1 min-w-[200px]">
              <label className="text-purple-200 text-sm mb-2 block">Filter Type</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white rounded-lg px-4 w-full">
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
            <div className="flex gap-2 min-w-[200px]">
              <Button
                onClick={() => exportHistory('csv')}
                disabled={loading}
                className="h-12 w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg shadow-md"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                Export CSV
              </Button>
              <Button
                onClick={() => exportHistory('json')}
                disabled={loading}
                className="h-12 w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-lg shadow-md"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                Export JSON
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-white/10 p-2 rounded-xl border border-white/10">
          <TabsTrigger value="overview" className="tab-trigger">
            <TrendingUp className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="details" className="tab-trigger">
            <Calendar className="h-4 w-4 mr-2" />
            Detailed History
          </TabsTrigger>
          <TabsTrigger value="analytics" className="tab-trigger">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="bg-white/5 backdrop-blur-lg border-white/10">
            <CardContent className="p-6">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {(() => {
                    const stats = getStats();
                    return (
                      <>
                        <div className="text-center p-4 rounded-xl bg-green-500/20 border border-green-500/30">
                          <BookOpen className="h-8 w-8 text-green-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white">{stats.totalClasses}</div>
                          <div className="text-green-200 text-sm">Classes Created</div>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-purple-500/20 border border-purple-500/30">
                          <QrCode className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white">{stats.totalQRSessions}</div>
                          <div className="text-purple-200 text-sm">QR Sessions</div>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-orange-500/20 border border-orange-500/30">
                          <TrendingUp className="h-8 w-8 text-orange-400 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-white">{stats.totalActivities}</div>
                          <div className="text-orange-200 text-sm">Total Activities</div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details">
          <Card className="bg-white/5 backdrop-blur-lg border-white/10">
            <CardContent className="p-6">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                </div>
              ) : getFilteredData().length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-white">Type</TableHead>
                        <TableHead className="text-white">Name/Title</TableHead>
                        <TableHead className="text-white">Date</TableHead>
                        <TableHead className="text-white">Time</TableHead>
                        <TableHead className="text-white">Status</TableHead>
                        <TableHead className="text-white">Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {getFilteredData().map((record, index) => {
                        const activityType = getActivityType(record);
                        return (
                          <TableRow key={index}>
                            <TableCell>
                              <Badge className={`${getActivityColor(activityType)} text-white`}>
                                {getActivityIcon(activityType)}
                                <span className="ml-1 capitalize">{activityType}</span>
                              </Badge>
                            </TableCell>
                            <TableCell className="text-white">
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
                                className={record.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}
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
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-200">No activity history found for the selected period.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card className="bg-white/5 backdrop-blur-lg border-white/10">
            <CardContent className="p-6">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                </div>
              ) : getFilteredData().length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">
                      {viewType === 'week' ? 'Weekly' : 'Monthly'} Activity Trend
                    </h3>
                    <div className="h-80">
                      <Line 
                        data={viewType === 'week' ? getWeeklyData() : getMonthlyData()}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              labels: { color: '#e2e8f0' }
                            }
                          },
                          scales: {
                            y: {
                              ticks: { color: '#e2e8f0' }
                            },
                            x: {
                              ticks: { color: '#e2e8f0' }
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-purple-400 mx-auto mb-4" />
                  <p className="text-purple-200">No data available for analytics.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClassHistoryTab;