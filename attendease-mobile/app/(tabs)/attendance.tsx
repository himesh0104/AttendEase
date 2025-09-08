import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Animated,
  Dimensions,
  ActivityIndicator,
  Share,
  Platform,
  ColorValue, // Import ColorValue for LinearGradient colors prop
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
// import { BlurView } from 'expo-blur'; // Removed as it's not used
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop, Text as SvgText } from 'react-native-svg';
import { useStudent } from '../../contexts/StudentContext'; // Assuming this path is correct

// --- Type Definitions ---

// Define a type for allowed icon names
type IconName = 'trophy' | 'star' | 'target' | 'chart' | 'qr' | 'calendar' | 'clock' | 'check' | 'x' | 'info' | 'search' | 'download' | 'filter' | 'trend' | 'award';

// Define props for the IconComponent
interface IconProps {
  name: IconName;     // Strictly typed icon names
  size?: number;      // Optional font size
  color?: string;     // Optional text color
}

// Emoji icons mapping
const icons: Record<IconName, string> = {
  trophy: '🏆',
  star: '⭐',
  target: '🎯',
  chart: '📊',
  qr: '📷',
  calendar: '📅',
  clock: '⏰',
  check: '✅',
  x: '❌',
  info: 'ℹ️',
  search: '🔍',
  download: '⬇️',
  filter: '⚙️',
  trend: '📈',
  award: '🏅',
};

// IconComponent definition
const IconComponent: React.FC<IconProps> = ({ name, size = 20, color = '#fff' }) => {
  return (
    <Text style={{ fontSize: size, color }}>
      {icons[name] || '•'}
    </Text>
  );
};

const { width: screenWidth } = Dimensions.get('window'); // screenWidth is not used, but kept for now.

// Enhanced Animated Progress Ring Component
interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  animate?: boolean;
}

const ProgressRing: React.FC<ProgressRingProps> = ({
  percent = 0,
  size = 80,
  strokeWidth = 10,
  animate = true,
}) => {
  const [animatedValue] = useState(new Animated.Value(0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (animate) {
      Animated.timing(animatedValue, {
        toValue: percent,
        duration: 1500,
        useNativeDriver: false,
      }).start();
    } else {
      animatedValue.setValue(percent);
    }
  }, [percent, animate, animatedValue]); // Added animatedValue to dependency array

  const getStatusColor = (p: number): string => { // Explicitly typed 'p' as number
    if (p >= 90) return '#10b981';
    if (p >= 75) return '#f59e0b';
    return '#ef4444';
  };

  const statusColor = getStatusColor(percent);
  const strokeDashoffset = circumference - (circumference * percent) / 100;

  return (
    <View style={styles.progressRingContainer}>
      <Svg width={size} height={size}>
        <Defs>
          <SvgGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={statusColor} stopOpacity="0.8" />
            <Stop offset="100%" stopColor={statusColor} stopOpacity="1" />
          </SvgGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#gradient)"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <SvgText
          x={size / 2}
          y={size / 2 + 6}
          textAnchor="middle"
          fontSize="18"
          fontWeight="bold"
          fill="white"
        >
          {Math.round(percent)}%
        </SvgText>
      </Svg>
      {percent >= 90 && (
        <View style={styles.trophyBadge}>
          <IconComponent name="trophy" size={16} color="#fbbf24" />
        </View>
      )}
    </View>
  );
};

// Attendance Trend Chart Component
interface TrendDataItem {
  date: string;
  percentage: number;
}

interface AttendanceTrendProps {
  data?: TrendDataItem[];
}

const AttendanceTrend: React.FC<AttendanceTrendProps> = ({ data = [] }) => {
  if (!data.length) return null;

  const maxValue = Math.max(...data.map(d => d.percentage));
  const minValue = Math.min(...data.map(d => d.percentage));
  const range = maxValue - minValue || 1;

  return (
    <LinearGradient
    colors={['rgba(139, 92, 246, 0.4)', 'rgba(59, 130, 246, 0.4)']} // Explicitly type colors
      style={styles.trendContainer}
    >
      <View style={styles.trendHeader}>
        <IconComponent name="chart" size={20} color="#c4b5fd" />
        <Text style={styles.trendTitle}>Attendance Trend</Text>
      </View>
      <View style={styles.chartContainer}>
        {data.slice(-7).map((item, index) => {
          const height = Math.max(((item.percentage - minValue) / range) * 60, 4);
          return (
            <View key={index} style={styles.chartBar}>
              <LinearGradient
                colors={['#8b5cf6', '#3b82f6']}
                style={[styles.bar, { height }]}
              />
              <Text style={styles.barLabel}>{item.percentage}%</Text>
            </View>
          );
        })}
      </View>
    </LinearGradient>
  );
};

// Achievement Badge Component
type AchievementType = 'streak' | 'attendance' | 'perfect';

interface AchievementBadgeProps {
  type: AchievementType;
  value: number; // Value is always a number for streak/percentage
  // icon?: IconName; // Icon is derived from type, so not needed as prop
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({ type, value }) => {
  const getBadgeConfig = (badgeType: AchievementType) => { // Renamed parameter to avoid conflict
    switch (badgeType) {
      case 'streak':
        return {
          colors: ['#10b981', '#059669'] as [ColorValue, ColorValue],
          text: `${value} Day Streak`,
          icon: 'star' as IconName // Explicitly cast to IconName
        };
      case 'attendance':
        return {
          colors: ['#3b82f6', '#8b5cf6'] as [ColorValue, ColorValue],
          text: `${value}% Attendance`,
          icon: 'trophy' as IconName
        };
      case 'perfect':
        return {
          colors: ['#f59e0b', '#f97316'] as [ColorValue, ColorValue],
          text: 'Perfect Week',
          icon: 'award' as IconName
        };
      default:
        return {
          colors: ['#8b5cf6', '#ec4899'] as [ColorValue, ColorValue],
          text: 'Achievement',
          icon: 'star' as IconName
        };
    }
  };

  const config = getBadgeConfig(type);

  return (
    <LinearGradient colors={config.colors} style={styles.achievementBadge}>
      <IconComponent name={config.icon} size={16} color="#fff" />
      <Text style={styles.achievementText}>{config.text}</Text>
    </LinearGradient>
  );
};

// Enhanced Course Card Component
interface Course {
  id: string;
  name: string;
  code: string;
}

interface CourseStats {
  total: number;
  attended: number;
  absent: number;
  percentage: number;
}

interface CourseCardProps {
  course: Course;
  stats: CourseStats;
  onPress: (course: Course) => void; // Explicitly type course parameter
}

const CourseCard: React.FC<CourseCardProps> = ({ course, stats, onPress }) => {
  const getStatusConfig = (percentage: number) => { // Explicitly type percentage parameter
    if (percentage >= 90) return {
      colors: ['rgba(59, 130, 246, 0.2)', 'rgba(139, 92, 246, 0.2)'] as [ColorValue, ColorValue],
      borderColor: 'rgba(96, 165, 250, 0.3)',
      textColor: '#93c5fd',
      label: 'Excellent',
      progressColor: '#6366f1'
    };
    if (percentage >= 75) return {
      colors: ['rgba(245, 158, 11, 0.2)', 'rgba(251, 146, 60, 0.2)'] as [ColorValue, ColorValue],
      borderColor: 'rgba(252, 211, 77, 0.3)',
      textColor: '#fcd34d',
      label: 'Good',
      progressColor: '#facc15'
    };
    return {
      colors: ['rgba(239, 68, 68, 0.2)', 'rgba(236, 72, 153, 0.2)'] as [ColorValue, ColorValue],
      borderColor: 'rgba(248, 113, 113, 0.3)',
      textColor: '#fca5a5',
      label: 'Needs Attention',
      progressColor: '#ef4444'
    };
  };

  const status = getStatusConfig(stats.percentage);

  return (
    <TouchableOpacity onPress={() => onPress(course)} activeOpacity={0.8}>
      <LinearGradient colors={status.colors} style={[styles.courseCard, { borderColor: status.borderColor }]}>
        <View style={styles.courseHeader}>
          <View style={styles.courseInfo}>
            <View style={styles.courseIcon}>
              <IconComponent name="qr" size={20} color="#c4b5fd" />
            </View>
            <View>
              <Text style={styles.courseName} numberOfLines={1}>
                {course.name}
              </Text>
              <Text style={styles.courseCode}>{course.code}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.colors[0], borderColor: status.borderColor }]}>
            <Text style={[styles.statusText, { color: status.textColor }]}>{status.label}</Text>
          </View>
        </View>

        <View style={styles.courseStats}>
          <ProgressRing
            percent={stats.percentage}
            size={70}
            strokeWidth={8}
            animate={true}
          />
          <View style={styles.statsText}>
            <View style={styles.statRow}>
              <IconComponent name="check" size={16} color="#93c5fd" />
              <Text style={styles.statLabel}>{stats.attended} Present</Text>
            </View>
            <View style={styles.statRow}>
              <IconComponent name="x" size={16} color="#fca5a5" />
              <Text style={styles.statLabel}>{stats.absent} Absent</Text>
            </View>
            <View style={styles.statRow}>
              <IconComponent name="info" size={16} color="#c4b5fd" />
              <Text style={styles.statLabel}>{stats.total} Total</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

// Tab Navigation Component
interface TabNavigationProps {
  activeTab: 'overview' | 'scan-history'; // Explicitly define tab names
  onTabChange: (tab: 'overview' | 'scan-history') => void; // Explicitly type tab parameter
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <LinearGradient
    colors={['rgba(139, 92, 246, 0.6)', 'rgba(59, 130, 246, 0.6)']} // Removed 'as [ColorValue, ColorValue]'
    style={styles.tabContainer}
    >
      <TouchableOpacity
        style={[styles.tab, activeTab === 'overview' && styles.activeTab]}
        onPress={() => onTabChange('overview')}
      >
        <IconComponent name="trend" size={16} color="#fff" />
        <Text style={styles.tabText}>Overview</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'scan-history' && styles.activeTab]}
        onPress={() => onTabChange('scan-history')}
      >
        <IconComponent name="qr" size={16} color="#fff" />
        <Text style={styles.tabText}>Scan History</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
};

// Search and Filter Component
interface SearchFilterProps {
  searchTerm: string;
  onSearchChange: (text: string) => void;
  filterStatus: 'all' | 'PRESENT' | 'LATE' | 'ABSENT'; // Explicitly define filter statuses
  onFilterChange: (status: 'all' | 'PRESENT' | 'LATE' | 'ABSENT') => void; // Explicitly type status parameter
}

const SearchFilter: React.FC<SearchFilterProps> = ({ searchTerm, onSearchChange, filterStatus, onFilterChange }) => {
  return (
    <View style={styles.searchFilterContainer}>
      <View style={styles.searchContainer}>
        <IconComponent name="search" size={20} color="#c4b5fd" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by course name or code..."
          placeholderTextColor="#c4b5fd"
          value={searchTerm}
          onChangeText={onSearchChange}
        />
      </View>
      {/* The filter button currently doesn't trigger a filter change.
          You might want to add a modal or dropdown here for filterStatus selection. */}
      <TouchableOpacity style={styles.filterButton} onPress={() => Alert.alert("Filter", "Filter options coming soon!")}>
        <IconComponent name="filter" size={20} color="#c4b5fd" />
      </TouchableOpacity>
    </View>
  );
};

// Scan History Item Component
interface Scan {
  id: string;
  courseName?: string;
  courseCode?: string;
  sessionTopic?: string;
  sessionId?: string;
  date?: string;
  qrSessionTime?: string;
  status?: 'PRESENT' | 'LATE' | 'ABSENT'; // Explicitly define possible statuses
}

interface ScanHistoryItemProps {
  scan: Scan;
}

const ScanHistoryItem: React.FC<ScanHistoryItemProps> = ({ scan }) => {
  const getStatusConfig = (status: Scan['status']) => { // Explicitly type status parameter
    switch (status) {
      case 'PRESENT':
        return {
          colors: ['rgba(16, 185, 129, 0.2)', 'rgba(5, 150, 105, 0.2)'] as [ColorValue, ColorValue],
          textColor: '#6ee7b7',
          icon: 'check' as IconName
        };
      case 'LATE':
        return {
          colors: ['rgba(245, 158, 11, 0.2)', 'rgba(217, 119, 6, 0.2)'] as [ColorValue, ColorValue],
          textColor: '#fcd34d',
          icon: 'clock' as IconName
        };
      case 'ABSENT':
        return {
          colors: ['rgba(239, 68, 68, 0.2)', 'rgba(220, 38, 38, 0.2)'] as [ColorValue, ColorValue],
          textColor: '#fca5a5',
          icon: 'x' as IconName
        };
      default:
        return {
          colors: ['rgba(139, 92, 246, 0.2)', 'rgba(124, 58, 237, 0.2)'] as [ColorValue, ColorValue],
          textColor: '#c4b5fd',
          icon: 'info' as IconName
        };
    }
  };

  const statusConfig = getStatusConfig(scan.status);

  return (
    <LinearGradient
    colors={['rgba(139, 92, 246, 0.7)', 'rgba(59, 130, 246, 0.7)']} // Removed 'as [ColorValue, ColorValue]'
    style={styles.scanHistoryItem}
    >
      <View style={styles.scanHeader}>
        <View style={styles.scanIcon}>
          <IconComponent name="qr" size={24} color="#c4b5fd" />
        </View>
        <View style={styles.scanInfo}>
          <Text style={styles.scanCourseName} numberOfLines={1}>
            {scan.courseName || 'Unknown Course'}
          </Text>
          {scan.courseCode && scan.courseCode !== 'N/A' && (
            <Text style={styles.scanCourseCode}>Code: {scan.courseCode}</Text>
          )}
          <Text style={styles.scanTopic} numberOfLines={1}>
            {scan.sessionTopic && scan.sessionTopic !== 'N/A'
              ? `Topic: ${scan.sessionTopic}`
              : `Session: ${scan.sessionId || 'N/A'}`
            }
          </Text>
        </View>
        <View style={styles.scanDateTime}>
          <View style={styles.dateTimeRow}>
            <IconComponent name="calendar" size={14} color="#c4b5fd" />
            <Text style={styles.dateTimeText}>
              {scan.date ? new Date(scan.date).toLocaleDateString() : 'N/A'}
            </Text>
          </View>
          <View style={styles.dateTimeRow}>
            <IconComponent name="clock" size={14} color="#c4b5fd" />
            <Text style={styles.dateTimeText}>
              {scan.qrSessionTime || (scan.date ? new Date(scan.date).toLocaleTimeString() : 'N/A')}
            </Text>
          </View>
        </View>
      </View>
      {scan.status && (
        <View style={styles.scanStatusContainer}>
          <LinearGradient colors={statusConfig.colors} style={styles.scanStatusBadge}>
            <IconComponent name={statusConfig.icon} size={14} color={statusConfig.textColor} />
            <Text style={[styles.scanStatusText, { color: statusConfig.textColor }]}>
              {scan.status}
            </Text>
          </LinearGradient>
        </View>
      )}
    </LinearGradient>
  );
};

// Main Attendance Tab Component
// Assuming the shape of data from useStudent context
interface StudentContextData {
  loading: boolean;
  error: string | null;
  courses: Course[];
  attendance: Array<{ date: string; status: 'PRESENT' | 'LATE' | 'ABSENT' }>; // Simplified for streak/trend calc
  scanHistory: Scan[];
  exportScanHistory: (format: string) => Promise<string>;
  getAttendanceStats: () => {
    overall?: CourseStats;
    courseWiseAttendance: { [key: string]: CourseStats };
  };
}

const AttendanceTab: React.FC = () => {
  // Ensure that the types of attendance match
  const { loading, error, courses, attendance, scanHistory, exportScanHistory, getAttendanceStats } = useStudent() as unknown as StudentContextData; // Cast to unknown first, then to StudentContextData
  const [activeTab, setActiveTab] = useState<'overview' | 'scan-history'>('overview'); // Explicitly type state
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'PRESENT' | 'LATE' | 'ABSENT'>('all'); // Explicitly type state

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8b5cf6" />
        <Text style={styles.loadingText}>Loading attendance data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <LinearGradient
      colors={['rgba(239, 68, 68, 0.2)', 'rgba(236, 72, 153, 0.2)']} // Removed 'as [ColorValue, ColorValue]'
      style={styles.errorContainer}
      >
        <IconComponent name="x" size={24} color="#fca5a5" />
        <Text style={styles.errorTitle}>Error loading attendance data</Text>
        <Text style={styles.errorText}>{error}</Text>
      </LinearGradient>
    );
  }

  // Add safety checks for getAttendanceStats
  const stats = getAttendanceStats() || { overall: null, courseWiseAttendance: {} };
  const overallPercentage = stats.overall?.percentage ?? 0;

  // Calculate present streak
  const presentStreak = (() => {
    let streak = 0;
    // Ensure attendance is an array before sorting
    const attendanceArray = Array.isArray(attendance) ? attendance : [];
    const sorted = [...attendanceArray].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    for (const a of sorted) {
      if (a.status === 'PRESENT') streak++;
      else break;
    }
    return streak;
  })();

  // Generate trend data (last 7 days)
  const trendData = (() => {
    const last7Days: TrendDataItem[] = []; // Explicitly type the array
    const attendanceArray = Array.isArray(attendance) ? attendance : [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      // Ensure attendance is an array before filtering
      const dayAttendance = attendanceArray.filter(a =>
        new Date(a.date).toDateString() === date.toDateString()
      );
      const present = dayAttendance.filter(a => a.status === 'PRESENT').length;
      const total = dayAttendance.length;
      last7Days.push({
        date: date.toDateString(),
        percentage: total > 0 ? Math.round((present / total) * 100) : 0
      });
    }
    return last7Days;
  })();

  // Filter scan history
  const scanHistoryArray = Array.isArray(scanHistory) ? scanHistory : [];
  const filteredScanHistory = scanHistoryArray.filter(scan => {
    const matchesSearch = (scan.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scan.courseCode?.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || scan.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleExport = async (format: string) => { // Explicitly type format parameter
    try {
      const data = await exportScanHistory(format);

      if (Platform.OS === 'ios' || Platform.OS === 'android') {
        await Share.share({
          message: data,
          title: `Scan History ${format.toUpperCase()}`,
        });
      } else {
        // For web, you might want to trigger a download or show the data
        Alert.alert('Export Data', `Here is your ${format.toUpperCase()} data:\n\n${data}`);
      }
    } catch (exportError: any) { // Explicitly type catch error
      Alert.alert('Export Failed', 'Unable to export scan history');
      console.error('Export failed:', exportError);
    }
  };

  const handleCoursePress = useCallback((course: Course) => { // Explicitly type course parameter
    Alert.alert(
      course.name,
      `View detailed attendance for ${course.name} (${course.code})`,
      [{ text: 'OK' }]
    );
  }, []);

  const renderOverview = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {/* Overall Attendance Card */}
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.8)', 'rgba(59, 130, 246, 0.8)']} // Removed 'as [ColorValue, ColorValue]'
        style={styles.overallCard}
      >
        <View style={styles.overallContent}>
          <View style={styles.progressSection}>
            <ProgressRing percent={overallPercentage} size={120} strokeWidth={15} animate={true} />
            <View style={styles.achievementsContainer}>
              {presentStreak > 1 && (
                <AchievementBadge type="streak" value={presentStreak} />
              )}
              {overallPercentage >= 90 && (
                <AchievementBadge type="attendance" value={overallPercentage} />
              )}
            </View>
          </View>

          <View style={styles.overallInfo}>
            <View style={styles.overallHeader}>
              <IconComponent name="award" size={32} color="#c4b5fd" />
              <Text style={styles.overallTitle}>Overall Attendance</Text>
            </View>

            <View style={styles.statsGrid}>
              <LinearGradient
                colors={['rgba(16, 185, 129, 0.2)', 'rgba(5, 150, 105, 0.2)']} // Explicitly type colors
                style={styles.statCard}
              >
                <View style={styles.statHeader}>
                  <IconComponent name="trend" size={20} color="#6ee7b7" />
                  <Text style={styles.statTitle}>Present</Text>
                </View>
                <Text style={styles.statValue}>{stats.overall?.attended ?? 0}</Text>
              </LinearGradient>

              <LinearGradient
                colors={['rgba(239, 68, 68, 0.2)', 'rgba(220, 38, 38, 0.2)']}// Explicitly type colors
                style={styles.statCard}
              >
                <View style={styles.statHeader}>
                  <IconComponent name="x" size={20} color="#fca5a5" />
                  <Text style={styles.statTitle}>Absent</Text>
                </View>
                <Text style={styles.statValue}>{stats.overall?.absent ?? 0}</Text>
              </LinearGradient>

              <LinearGradient
                colors={['rgba(139, 92, 246, 0.2)', 'rgba(124, 58, 237, 0.2)']} // Explicitly type colors
                style={styles.statCard}
              >
                <View style={styles.statHeader}>
                  <IconComponent name="info" size={20} color="#c4b5fd" />
                  <Text style={styles.statTitle}>Total</Text>
                </View>
                <Text style={styles.statValue}>{stats.overall?.total ?? 0}</Text>
              </LinearGradient>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Attendance Trend */}
      <AttendanceTrend data={trendData} />

      {/* Course Performance */}
      <View style={styles.coursesSection}>
        <View style={styles.sectionHeader}>
          <IconComponent name="target" size={24} color="#c4b5fd" />
          <Text style={styles.sectionTitle}>Course Performance</Text>
        </View>

        <View style={styles.coursesGrid}>
          {(Array.isArray(courses) ? courses : []).map((course) => {
            const courseWiseAttendance = stats.courseWiseAttendance || {};
            const courseStats = courseWiseAttendance[course.code] || {
              total: 0,
              attended: 0,
              absent: 0,
              percentage: 0
            };

            return (
              <CourseCard
                key={course.id}
                course={course}
                stats={courseStats}
                onPress={handleCoursePress}
              />
            );
          })}
        </View>
      </View>
    </ScrollView>
  );

  const renderScanHistory = () => (
    <View style={styles.tabContent}>
      {/* Header */}
      <View style={styles.scanHistoryHeader}>
        <View>
          <View style={styles.sectionHeader}>
            <IconComponent name="qr" size={24} color="#c4b5fd" />
            <Text style={styles.sectionTitle}>QR Scan History</Text>
          </View>
          <Text style={styles.sectionSubtitle}>Track all your QR code scans and attendance marks</Text>
        </View>
        <View style={styles.exportButtons}>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => handleExport('csv')}
          >
            <IconComponent name="download" size={16} color="#fff" />
            <Text style={styles.exportButtonText}>CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => handleExport('json')}
          >
            <IconComponent name="download" size={16} color="#fff" />
            <Text style={styles.exportButtonText}>JSON</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search and Filter */}
      <SearchFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterStatus={filterStatus}
        onFilterChange={setFilterStatus}
      />

      {/* Scan History List */}
      <ScrollView style={styles.scanHistoryList} showsVerticalScrollIndicator={false}>
        {filteredScanHistory.length > 0 ? (
          filteredScanHistory.map((scan, index) => (
            <ScanHistoryItem key={index} scan={scan} />
          ))
        ) : (
          <View style={styles.emptyState}>
            <IconComponent name="qr" size={64} color="rgba(196, 181, 253, 0.5)" />
            <Text style={styles.emptyTitle}>No Scan History Found</Text>
            <Text style={styles.emptyText}>
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Start attending classes to build your scan history.'
              }
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['rgba(139, 92, 246, 0.2)', 'rgba(59, 130, 246, 0.2)', 'rgba(79, 70, 229, 0.2)']} // Explicitly type colors
        style={styles.background}
      />

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      {activeTab === 'overview' ? renderOverview() : renderScanHistory()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f23',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f23',
  },
  loadingText: {
    color: '#c4b5fd',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    margin: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.3)',
  },
  errorTitle: {
    color: '#fca5a5',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  errorText: {
    color: '#fca5a5',
    marginTop: 4,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 16,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabText: {
    color: '#fff',
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  overallCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  overallContent: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 24,
  },
  progressSection: {
    alignItems: 'center',
    gap: 16,
  },
  progressRingContainer: {
    position: 'relative',
  },
  trophyBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    borderRadius: 12,
    padding: 4,
  },
  achievementsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  achievementText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  overallInfo: {
    width: '100%',
    gap: 24,
  },
  overallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
  },
  overallTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  statValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  trendContainer: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  trendTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end', // Corrected from 'end' to 'flex-end'
    justifyContent: 'space-between',
    height: 80,
    gap: 4,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  bar: {
    width: '100%',
    borderRadius: 2,
    minHeight: 4,
  },
  barLabel: {
    color: '#c4b5fd',
    fontSize: 10,
  },
  coursesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  sectionSubtitle: {
    color: '#c4b5fd',
    fontSize: 14,
    marginTop: 4,
  },
  coursesGrid: {
    gap: 16,
  },
  courseCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  courseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  courseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  courseIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 8,
    borderRadius: 8,
  },
  courseName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  courseCode: {
    color: '#c4b5fd',
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  courseStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    gap: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statLabel: {
    color: '#c4b5fd',
    fontSize: 12,
  },
  scanHistoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 16,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  searchFilterContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 48,
  },
  scanHistoryList: {
    flex: 1,
  },
  scanHistoryItem: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  scanHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  scanIcon: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    padding: 12,
    borderRadius: 12,
  },
  scanInfo: {
    flex: 1,
    gap: 4,
  },
  scanCourseName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanCourseCode: {
    color: '#c4b5fd',
    fontSize: 12,
  },
  scanTopic: {
    color: '#c4b5fd',
    fontSize: 12,
  },
  scanDateTime: {
    alignItems: 'flex-end',
    gap: 4,
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateTimeText: {
    color: '#c4b5fd',
    fontSize: 12,
  },
  scanStatusContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  scanStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    gap: 4,
  },
  scanStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    color: '#c4b5fd',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default AttendanceTab;
