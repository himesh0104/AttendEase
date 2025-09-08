import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useFaculty } from '../../contexts/FacultyContext';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Colors from '../../constants/Colors';

type TabType = 'dashboard' | 'classes' | 'attendance' | 'analytics' | 'announcements' | 'leave-requests';

const FacultyDashboard = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    profile,
    classes,
    attendance,
    analytics,
    loading,
    error,
    selectedClass,
    setSelectedClass,
    fetchProfile,
    fetchClasses,
    fetchAttendance,
    fetchAnalytics,
    markAttendance,
    createAnnouncement,
    getLeaveRequests,
    approveLeaveRequest,
  } = useFaculty();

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
        fetchClasses(),
        fetchAttendance(),
        fetchAnalytics(),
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

  const handleMarkAttendance = () => {
    router.push('/mark-attendance');
  };

  const handleCreateAnnouncement = () => {
    router.push('/create-announcement');
  };

  const tabs: { key: TabType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'dashboard', label: 'Overview', icon: 'grid' },
    { key: 'classes', label: 'Classes', icon: 'book' },
    { key: 'attendance', label: 'Attendance', icon: 'people' },
    { key: 'analytics', label: 'Analytics', icon: 'bar-chart' },
    { key: 'announcements', label: 'Announcements', icon: 'megaphone' },
    { key: 'leave-requests', label: 'Leave Requests', icon: 'calendar' },
  ];

  const renderDashboard = () => (
    <View style={styles.tabContent}>
      {/* Quick Actions */}
      <Card variant="glass" style={styles.actionsCard}>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.actionsGrid}>
            <Button
              title="Mark Attendance"
              onPress={handleMarkAttendance}
              icon={<Ionicons name="checkmark-circle" size={20} color={Colors.text.primary} />}
              style={styles.actionButton}
            />
            <Button
              title="Create Announcement"
              onPress={handleCreateAnnouncement}
              icon={<Ionicons name="megaphone" size={20} color={Colors.text.primary} />}
              style={styles.actionButton}
            />
          </View>
        </CardContent>
      </Card>

      {/* Statistics */}
      {analytics && (
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <CardContent>
              <View style={styles.statContent}>
                <Ionicons name="school" size={24} color={Colors.info.main} />
                <Text style={styles.statValue}>{analytics.totalClasses}</Text>
                <Text style={styles.statLabel}>Total Classes</Text>
              </View>
            </CardContent>
          </Card>

          <Card style={styles.statCard}>
            <CardContent>
              <View style={styles.statContent}>
                <Ionicons name="people" size={24} color={Colors.success.main} />
                <Text style={styles.statValue}>{analytics.totalStudents}</Text>
                <Text style={styles.statLabel}>Total Students</Text>
              </View>
            </CardContent>
          </Card>

          <Card style={styles.statCard}>
            <CardContent>
              <View style={styles.statContent}>
                <Ionicons name="trending-up" size={24} color={Colors.warning.main} />
                <Text style={styles.statValue}>{analytics.averageAttendance}%</Text>
                <Text style={styles.statLabel}>Avg Attendance</Text>
              </View>
            </CardContent>
          </Card>
        </View>
      )}

      {/* Recent Classes */}
      <Card style={styles.classesCard}>
        <CardHeader>
          <CardTitle>Recent Classes</CardTitle>
        </CardHeader>
        <CardContent>
          {classes.slice(0, 3).map((classItem) => (
            <View key={classItem.id} style={styles.classItem}>
              <View style={styles.classInfo}>
                <Text style={styles.className}>{classItem.name}</Text>
                <Text style={styles.classCode}>{classItem.code}</Text>
                <Text style={styles.classSchedule}>{classItem.schedule}</Text>
              </View>
              <View style={styles.classStats}>
                <Text style={styles.studentCount}>{classItem.totalStudents} students</Text>
                <Text style={styles.attendanceRate}>{classItem.attendanceRate}% attendance</Text>
              </View>
            </View>
          ))}
        </CardContent>
      </Card>
    </View>
  );

  const renderClasses = () => (
    <View style={styles.tabContent}>
      {classes.map((classItem) => (
        <Card key={classItem.id} style={styles.classCard}>
          <CardContent>
            <View style={styles.classHeader}>
              <Text style={styles.className}>{classItem.name}</Text>
              <Text style={styles.classCode}>{classItem.code}</Text>
            </View>
            <Text style={styles.classSchedule}>Schedule: {classItem.schedule}</Text>
            <Text style={styles.classRoom}>Room: {classItem.room}</Text>
            <View style={styles.classStats}>
              <Text style={styles.studentCount}>{classItem.totalStudents} students</Text>
              <Text style={styles.attendanceRate}>{classItem.attendanceRate}% attendance</Text>
            </View>
            <View style={styles.classActions}>
              <Button
                title="View Attendance"
                onPress={() => {
                  setSelectedClass(classItem.id);
                  setActiveTab('attendance');
                }}
                variant="outline"
                size="small"
              />
              <Button
                title="Mark Attendance"
                onPress={handleMarkAttendance}
                size="small"
              />
            </View>
          </CardContent>
        </Card>
      ))}
    </View>
  );

  const renderAttendance = () => (
    <View style={styles.tabContent}>
      {selectedClass && (
        <Card style={styles.selectedClassCard}>
          <CardContent>
            <Text style={styles.selectedClassText}>
              Showing attendance for: {classes.find(c => c.id === selectedClass)?.name}
            </Text>
            <Button
              title="Clear Selection"
              onPress={() => setSelectedClass(null)}
              variant="ghost"
              size="small"
            />
          </CardContent>
        </Card>
      )}

      {attendance.map((attendanceRecord) => (
        <Card key={attendanceRecord.classId} style={styles.attendanceCard}>
          <CardContent>
            <View style={styles.attendanceHeader}>
              <Text style={styles.className}>{attendanceRecord.className}</Text>
              <Text style={styles.attendanceDate}>{attendanceRecord.date}</Text>
            </View>
            <View style={styles.attendanceStats}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{attendanceRecord.totalPresent}</Text>
                <Text style={styles.statLabel}>Present</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{attendanceRecord.totalAbsent}</Text>
                <Text style={styles.statLabel}>Absent</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{attendanceRecord.totalLate}</Text>
                <Text style={styles.statLabel}>Late</Text>
              </View>
            </View>
            <Button
              title="View Details"
              onPress={() => router.push(`/attendance-details/${attendanceRecord.classId}`)}
              variant="outline"
              size="small"
            />
          </CardContent>
        </Card>
      ))}
    </View>
  );

  const renderAnalytics = () => (
    <View style={styles.tabContent}>
      {analytics && (
        <>
          <Card style={styles.analyticsCard}>
            <CardHeader>
              <CardTitle>Attendance Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.attendanceTrend.map((trend, index) => (
                <View key={index} style={styles.trendItem}>
                  <Text style={styles.trendDate}>{trend.date}</Text>
                  <Text style={styles.trendPercentage}>{trend.percentage}%</Text>
                </View>
              ))}
            </CardContent>
          </Card>

          <Card style={styles.analyticsCard}>
            <CardHeader>
              <CardTitle>Top Performing Classes</CardTitle>
            </CardHeader>
            <CardContent>
              {analytics.topPerformingClasses.map((classItem, index) => (
                <View key={index} style={styles.topClassItem}>
                  <Text style={styles.topClassName}>{classItem.className}</Text>
                  <Text style={styles.topClassRate}>{classItem.attendanceRate}%</Text>
                </View>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </View>
  );

  const renderAnnouncements = () => (
    <View style={styles.tabContent}>
      <Button
        title="Create New Announcement"
        onPress={handleCreateAnnouncement}
        icon={<Ionicons name="add" size={20} color={Colors.text.primary} />}
        style={styles.newAnnouncementButton}
      />
      {/* Announcements list would go here */}
    </View>
  );

  const renderLeaveRequests = () => (
    <View style={styles.tabContent}>
      {/* Leave requests list would go here */}
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'classes':
        return renderClasses();
      case 'attendance':
        return renderAttendance();
      case 'analytics':
        return renderAnalytics();
      case 'announcements':
        return renderAnnouncements();
      case 'leave-requests':
        return renderLeaveRequests();
      default:
        return renderDashboard();
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={Colors.gradient.background}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Header */}
      <Card variant="glass" style={styles.headerCard}>
        <CardContent>
          <View style={styles.headerContent}>
            <View style={styles.headerInfo}>
              <View style={styles.logoContainer}>
                <Ionicons name="sparkles" size={24} color={Colors.text.primary} />
              </View>
              <View>
                <Text style={styles.welcomeText}>
                  Welcome back, {user?.name || 'Faculty'}!
                </Text>
                <Text style={styles.roleText}>{user?.role || 'Faculty'}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Ionicons name="log-out-outline" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>
        </CardContent>
      </Card>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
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
              size={20}
              color={activeTab === tab.key ? Colors.text.primary : Colors.text.muted}
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderTabContent()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.text.primary,
    fontSize: 16,
  },
  headerCard: {
    margin: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    marginRight: 12,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  roleText: {
    fontSize: 14,
    color: Colors.text.muted,
  },
  logoutButton: {
    padding: 8,
  },
  tabsContainer: {
    backgroundColor: Colors.background.surface,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  tabsContent: {
    padding: 4,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 2,
    gap: 8,
  },
  activeTab: {
    backgroundColor: Colors.primary.main,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text.muted,
  },
  activeTabText: {
    color: Colors.text.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabContent: {
    gap: 16,
  },
  actionsCard: {
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  statContent: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.text.muted,
    marginTop: 4,
  },
  classesCard: {
    marginTop: 16,
  },
  classCard: {
    marginBottom: 12,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  className: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  classCode: {
    fontSize: 14,
    color: Colors.text.muted,
  },
  classSchedule: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  classRoom: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 8,
  },
  classStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  studentCount: {
    fontSize: 14,
    color: Colors.info.main,
    fontWeight: '500',
  },
  attendanceRate: {
    fontSize: 14,
    color: Colors.success.main,
    fontWeight: '500',
  },
  classActions: {
    flexDirection: 'row',
    gap: 8,
  },
  classItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.primary,
  },
  classInfo: {
    flex: 1,
  },
  selectedClassCard: {
    marginBottom: 16,
  },
  selectedClassText: {
    fontSize: 16,
    color: Colors.text.primary,
    marginBottom: 8,
  },
  attendanceCard: {
    marginBottom: 12,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  attendanceDate: {
    fontSize: 14,
    color: Colors.text.muted,
  },
  attendanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  analyticsCard: {
    marginBottom: 16,
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.primary,
  },
  trendDate: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  trendPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  topClassItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.primary,
  },
  topClassName: {
    fontSize: 14,
    color: Colors.text.primary,
  },
  topClassRate: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.success.main,
  },
  newAnnouncementButton: {
    marginBottom: 16,
  },
});

export default FacultyDashboard; 