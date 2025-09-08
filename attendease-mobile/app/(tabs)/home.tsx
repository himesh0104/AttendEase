import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useStudent } from '../../contexts/StudentContext';
import Colors from '../../constants/Colors';

const { width } = Dimensions.get('window');

type TabType = 'courses' | 'attendance' | 'announcements' | 'leave-requests';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabType>('courses');
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    profile,
    courses,
    attendance,
    scanHistory,
    announcements,
    leaveRequests,
    todayClasses,
    loading,
    error,
    fetchProfile,
    fetchCourses,
    fetchAttendance,
    fetchScanHistory,
    fetchAnnouncements,
    fetchLeaveRequests,
    fetchTodayClasses,
    getAttendanceStats,
  } = useStudent();

  useEffect(() => {
    if (!user) {
      router.replace('/login');
      return;
    }

    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchProfile(),
        fetchCourses(),
        fetchAttendance(),
        fetchScanHistory(),
        fetchAnnouncements(),
        fetchLeaveRequests(),
        fetchTodayClasses(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  const handleQRScan = () => {
    router.push('/qr-scanner');
  };

  const overallStats = getAttendanceStats();

  const tabs: { key: TabType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'courses', label: 'Courses', icon: 'book' },
    { key: 'attendance', label: 'Attendance', icon: 'trending-up' },
    { key: 'announcements', label: 'Announcements', icon: 'notifications' },
    { key: 'leave-requests', label: 'Leave Requests', icon: 'calendar' },
  ];

  const renderCourses = () => (
    <View style={styles.tabContent}>
      {courses.map((course, index) => (
        <View key={course.id} style={[styles.courseCard, index === courses.length - 1 && styles.lastCourseCard]}>
            <View style={styles.courseHeader}>
            <View style={styles.courseInfo}>
              <Text style={styles.courseName}>{course.name}</Text>
              <Text style={styles.courseCode}>{course.code}</Text>
            </View>
            <View style={styles.courseAttendanceBadge}>
              <Text style={styles.courseAttendanceText}>{course.attendanceRate}%</Text>
            </View>
            </View>
            <Text style={styles.courseInstructor}>Instructor: {course.instructor}</Text>
            <Text style={styles.courseSchedule}>Schedule: {course.schedule}</Text>
            <View style={styles.courseStats}>
              <Text style={styles.courseAttendance}>
                Attendance: {course.attendanceRate}%
              </Text>
              <Text style={styles.courseClasses}>
                Classes: {course.attendedClasses}/{course.totalClasses}
              </Text>
            </View>
        </View>
      ))}
    </View>
  );

  const renderAttendance = () => (
    <View style={styles.tabContent}>
      {attendance.map((record, index) => (
        <View key={record.id} style={[styles.attendanceCard, index === attendance.length - 1 && styles.lastAttendanceCard]}>
            <View style={styles.attendanceHeader}>
              <Text style={styles.courseName}>{record.courseName}</Text>
              <View style={[
                styles.statusBadge,
                record.status === 'present' && styles.statusPresent,
                record.status === 'absent' && styles.statusAbsent,
                record.status === 'late' && styles.statusLate,
              ]}>
                <Text style={styles.statusText}>
                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                </Text>
              </View>
            </View>
            <Text style={styles.attendanceDate}>{record.date}</Text>
            <Text style={styles.attendanceTime}>{record.time}</Text>
        </View>
      ))}
    </View>
  );

  const renderAnnouncements = () => (
    <View style={styles.tabContent}>
      {announcements.map((announcement, index) => (
        <View key={announcement.id} style={[styles.announcementCard, index === announcements.length - 1 && styles.lastAnnouncementCard]}>
            <View style={styles.announcementHeader}>
              <Text style={styles.announcementTitle}>{announcement.title}</Text>
              <View style={[
                styles.priorityBadge,
                announcement.priority === 'high' && styles.priorityHigh,
                announcement.priority === 'medium' && styles.priorityMedium,
                announcement.priority === 'low' && styles.priorityLow,
              ]}>
                <Text style={styles.priorityText}>{announcement.priority}</Text>
              </View>
            </View>
            <Text style={styles.announcementContent}>{announcement.content}</Text>
            <Text style={styles.announcementMeta}>
              By {announcement.author} • {announcement.date}
            </Text>
        </View>
      ))}
    </View>
  );

  const renderLeaveRequests = () => (
    <View style={styles.tabContent}>
      <TouchableOpacity style={styles.newRequestButton} onPress={() => router.push('/leave-request')}>
        <LinearGradient
          colors={['#7c3aed', '#3b82f6']}
          style={styles.newRequestGradient}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.newRequestText}>Submit New Leave Request</Text>
        </LinearGradient>
      </TouchableOpacity>
      
      {leaveRequests.map((request, index) => (
        <View key={request.id} style={[styles.leaveCard, index === leaveRequests.length - 1 && styles.lastLeaveCard]}>
            <Text style={styles.leaveReason}>{request.reason}</Text>
            <Text style={styles.leaveDates}>
              {request.startDate} - {request.endDate}
            </Text>
            <View style={[
              styles.statusBadge,
              request.status === 'approved' && styles.statusPresent,
              request.status === 'rejected' && styles.statusAbsent,
              request.status === 'pending' && styles.statusLate,
            ]}>
              <Text style={styles.statusText}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </Text>
            </View>
        </View>
      ))}
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'courses':
        return renderCourses();
      case 'attendance':
        return renderAttendance();
      case 'announcements':
        return renderAnnouncements();
      case 'leave-requests':
        return renderLeaveRequests();
      default:
        return renderCourses();
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['#312e81', '#6d28d9', '#db2777']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.loadingContent}>
          <Ionicons name="sparkles" size={60} color="#fff" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </View>
    );
  }

  if (error) {
  return (
    <View style={styles.container}>
      <LinearGradient
          colors={['#312e81', '#6d28d9', '#db2777']}
        style={StyleSheet.absoluteFill}
      />
        <View style={styles.errorContainer}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Error Loading Dashboard</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadData}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#312e81" />
      <LinearGradient
        colors={['#312e81', '#6d28d9', '#db2777']}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
      {/* Header */}
          <View style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={styles.headerInfo}>
              <View style={styles.logoContainer}>
                  <Ionicons name="sparkles" size={32} color="#fff" />
              </View>
                <View style={styles.welcomeSection}>
                <Text style={styles.welcomeText}>
                  Welcome back, {user?.name || 'Student'}!
                </Text>
                  <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{user?.role || 'Student'}</Text>
              </View>
            </View>
              </View>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <LinearGradient
                  colors={['#7c3aed', '#3b82f6']}
                  style={styles.logoutGradient}
                >
                  <Ionicons name="log-out-outline" size={16} color="#fff" />
                  <Text style={styles.logoutText}>Logout</Text>
                </LinearGradient>
            </TouchableOpacity>
          </View>
            
            <View style={styles.dateTimeSection}>
              <View style={styles.dateTimeItem}>
                <Ionicons name="calendar" size={16} color="#cbd5e1" />
                <Text style={styles.dateTimeText}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </Text>
              </View>
              <View style={styles.dateTimeItem}>
                <Ionicons name="time" size={16} color="#cbd5e1" />
                <Text style={styles.dateTimeText}>
                  {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
            
            <Text style={styles.headerDescription}>
              Track your attendance, manage your classes, and stay updated with your academic progress.
            </Text>
          </View>

          {/* QR Scanner Section */}
          <View style={styles.qrCard}>
            <View style={styles.qrHeader}>
              <View style={styles.qrHeaderLeft}>
                <View style={styles.qrIconContainer}>
                  <Ionicons name="qr-code" size={24} color="#60a5fa" />
                </View>
                <View style={styles.qrHeaderText}>
                  <Text style={styles.qrTitle}>Quick Attendance</Text>
                  <Text style={styles.qrSubtitle}>Scan your course QR code to mark attendance instantly</Text>
                </View>
              </View>
              <View style={styles.qrLegend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
                  <Text style={styles.legendText}>Present</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
                  <Text style={styles.legendText}>Absent</Text>
                </View>
              </View>
            </View>
            
            <View style={styles.qrContent}>
              <View style={styles.qrScannerSection}>
                <TouchableOpacity style={styles.scanButton} onPress={handleQRScan}>
                  <LinearGradient
                    colors={['#60a5fa', '#3b82f6']}
                    style={styles.scanButtonGradient}
                  >
                    <Ionicons name="camera" size={24} color="#fff" />
                    <Text style={styles.scanButtonText}>Start Scanning</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              <View style={styles.qrInstructions}>
                <View style={styles.instructionCard}>
                  <View style={styles.instructionHeader}>
                    <Ionicons name="qr-code" size={20} color="#60a5fa" />
                    <Text style={styles.instructionTitle}>How to mark attendance</Text>
                  </View>
                  <View style={styles.instructionList}>
                    <View style={styles.instructionItem}>
                      <View style={styles.instructionNumber}>
                        <Text style={styles.instructionNumberText}>1</Text>
                      </View>
                      <Text style={styles.instructionText}>Click "Start Scanning" to activate your camera</Text>
                    </View>
                    <View style={styles.instructionItem}>
                      <View style={styles.instructionNumber}>
                        <Text style={styles.instructionNumberText}>2</Text>
                      </View>
                      <Text style={styles.instructionText}>Point your camera at the QR code displayed in class</Text>
                    </View>
                    <View style={styles.instructionItem}>
                      <View style={styles.instructionNumber}>
                        <Text style={styles.instructionNumberText}>3</Text>
                      </View>
                      <Text style={styles.instructionText}>Wait for the success message to confirm your attendance</Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.instructionCard}>
                  <View style={styles.instructionHeader}>
                    <Ionicons name="information-circle" size={20} color="#60a5fa" />
                    <Text style={styles.instructionTitle}>Tips</Text>
                  </View>
                  <View style={styles.tipsList}>
                    <View style={styles.tipItem}>
                      <Text style={styles.tipBullet}>•</Text>
                      <Text style={styles.tipText}>Ensure good lighting for better scanning</Text>
                    </View>
                    <View style={styles.tipItem}>
                      <Text style={styles.tipBullet}>•</Text>
                      <Text style={styles.tipText}>Keep the QR code steady in the frame</Text>
                    </View>
                    <View style={styles.tipItem}>
                      <Text style={styles.tipBullet}>•</Text>
                      <Text style={styles.tipText}>Scan only during your scheduled class time</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Main Dashboard Content */}
          <View style={styles.mainCard}>
            <View style={styles.mainHeader}>
              <Text style={styles.mainTitle}>Overview</Text>
            </View>
            
            <View style={styles.tabsContainer}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContent}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon}
                      size={16}
                      color={activeTab === tab.key ? '#fff' : '#cbd5e1'}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

              <View style={styles.headerActions}>
                <TouchableOpacity style={styles.settingsButton}>
                  <Ionicons name="person" size={16} color="#cbd5e1" />
                  <Text style={styles.settingsText}>Settings</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.logoutButtonSmall} onPress={handleLogout}>
                  <LinearGradient
                    colors={['#7c3aed', '#3b82f6']}
                    style={styles.logoutGradientSmall}
                  >
                    <Ionicons name="log-out-outline" size={16} color="#fff" />
                    <Text style={styles.logoutTextSmall}>Logout</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.tabContentContainer}>
        {renderTabContent()}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorCard: {
    backgroundColor: 'rgba(239, 68, 68, 0.5)',
    borderWidth: 1,
    borderColor: '#dc2626',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  errorMessage: {
    color: '#fca5a5',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    borderWidth: 1,
    borderColor: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#fca5a5',
  },
  headerCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logoContainer: {
    marginRight: 12,
  },
  welcomeSection: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
    borderWidth: 1,
    borderColor: '#3b82f6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  roleText: {
    color: '#93c5fd',
    fontSize: 14,
    fontWeight: '500',
  },
  logoutButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
  },
  dateTimeSection: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateTimeText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  headerDescription: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  qrCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  qrHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 16,
  },
  qrHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  qrIconContainer: {
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
    padding: 8,
    borderRadius: 8,
  },
  qrHeaderText: {
    flex: 1,
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  qrSubtitle: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  qrLegend: {
    flexDirection: 'row',
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#cbd5e1',
    fontSize: 12,
  },
  qrContent: {
    padding: 24,
    paddingTop: 0,
  },
  qrScannerSection: {
    marginBottom: 24,
  },
  scanButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  scanButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  scanButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  qrInstructions: {
    gap: 16,
  },
  instructionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
  },
  instructionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  instructionList: {
    gap: 8,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  instructionNumber: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  instructionNumberText: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '600',
  },
  instructionText: {
    color: '#cbd5e1',
    fontSize: 14,
    flex: 1,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tipBullet: {
    color: '#60a5fa',
    fontSize: 14,
    marginTop: 2,
  },
  tipText: {
    color: '#cbd5e1',
    fontSize: 14,
    flex: 1,
  },
  mainCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    padding: 24,
  },
  mainHeader: {
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f1f5f9',
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tabsContent: {
    paddingVertical: 4,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeTab: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#cbd5e1',
  },
  activeTabText: {
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  settingsText: {
    color: '#cbd5e1',
    fontSize: 14,
  },
  logoutButtonSmall: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  logoutGradientSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  logoutTextSmall: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContentContainer: {
    minHeight: 200,
  },
  tabContent: {
    gap: 12,
  },
  courseCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  lastCourseCard: {
    marginBottom: 0,
  },
  courseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  courseCode: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  courseAttendanceBadge: {
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  courseAttendanceText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  courseInstructor: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 4,
  },
  courseSchedule: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 8,
  },
  courseStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  courseAttendance: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '500',
  },
  courseClasses: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  attendanceCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  lastAttendanceCard: {
    marginBottom: 0,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  attendanceDate: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 4,
  },
  attendanceTime: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  announcementCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  lastAnnouncementCard: {
    marginBottom: 0,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  priorityHigh: {
    backgroundColor: '#ef4444',
  },
  priorityMedium: {
    backgroundColor: '#f59e0b',
  },
  priorityLow: {
    backgroundColor: '#10b981',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'uppercase',
  },
  announcementContent: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 8,
    lineHeight: 20,
  },
  announcementMeta: {
    fontSize: 12,
    color: '#cbd5e1',
  },
  newRequestButton: {
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  newRequestGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  newRequestText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  leaveCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  lastLeaveCard: {
    marginBottom: 0,
  },
  leaveReason: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  leaveDates: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  statusPresent: {
    backgroundColor: '#10b981',
  },
  statusAbsent: {
    backgroundColor: '#ef4444',
  },
  statusLate: {
    backgroundColor: '#f59e0b',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
});

export default StudentDashboard; 