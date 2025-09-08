import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useStudent } from '../../contexts/StudentContext';
import Colors from '../../constants/Colors';

// Use the Course interface from StudentContext - no need to redefine

const CoursesScreen = () => {
  const { courses, loading, error, fetchCourses, fetchAllCourses, requestEnrollment } = useStudent();
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [enrollmentStatus, setEnrollmentStatus] = useState<{ [key: string]: string }>({});
  const [loadingRequest, setLoadingRequest] = useState<string | null>(null);
  const [fetching, setFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const loadCourses = async () => {
      setFetching(true);
      try {
        await fetchCourses();
        const allAvailableCourses = await fetchAllCourses();
        setAllCourses(allAvailableCourses);
      } catch (err) {
        console.error('Error loading courses:', err);
      } finally {
        setFetching(false);
      }
    };
    loadCourses();
  }, []);

  // Separate effect to update enrollment status when courses change
  useEffect(() => {
    if (allCourses.length > 0 && courses.length >= 0) {
      const enrolledIds = new Set(courses.map(c => c.id));
      const status: { [key: string]: string } = {};
      allCourses.forEach(course => {
        if (enrolledIds.has(course.id)) {
          status[course.id] = 'ENROLLED';
        } else {
          status[course.id] = 'AVAILABLE';
        }
      });
      setEnrollmentStatus(status);
    }
  }, [courses, allCourses]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchCourses();
      const allAvailableCourses = await fetchAllCourses();
      setAllCourses(allAvailableCourses);
    } catch (err) {
      console.error('Error refreshing courses:', err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleEnrollmentRequest = async (course: any) => {
    setLoadingRequest(course.id);
    try {
      await requestEnrollment(course.id);
      setEnrollmentStatus(prev => ({ ...prev, [course.id]: 'PENDING' }));
      Alert.alert('Success', 'Enrollment request submitted successfully!');
    } catch (error) {
      console.error('Enrollment request error:', error);
      Alert.alert('Error', 'Failed to submit enrollment request');
    } finally {
      setLoadingRequest(null);
    }
  };

  // Filter and search logic
  const filteredCourses = allCourses.filter((course: any) => {
    const matchesSearch = course.name.toLowerCase().includes(search.toLowerCase()) || 
                          course.code.toLowerCase().includes(search.toLowerCase());
    const status = enrollmentStatus[course.id] || 'AVAILABLE';
    if (filter === 'all') return matchesSearch;
    if (filter === 'enrolled') return status === 'ENROLLED' && matchesSearch;
    if (filter === 'available') return status !== 'ENROLLED' && matchesSearch;
    return matchesSearch;
  });

  if (loading || fetching) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
        <Text style={styles.loadingText}>Loading courses...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={Colors.error?.main || '#ef4444'} />
        <Text style={styles.errorText}>Error loading courses</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchCourses}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Courses</Text>
          <Text style={styles.subtitle}>Browse and manage your courses</Text>
        </View>

        {/* Search and Filter Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color={Colors.text.muted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by course name or code..."
              placeholderTextColor={Colors.text.muted}
              value={search}
              onChangeText={setSearch}
            />
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
              onPress={() => setFilter('all')}
            >
              <Text style={[styles.filterButtonText, filter === 'all' && styles.filterButtonTextActive]}>All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'enrolled' && styles.filterButtonActive]}
              onPress={() => setFilter('enrolled')}
            >
              <Text style={[styles.filterButtonText, filter === 'enrolled' && styles.filterButtonTextActive]}>Enrolled</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'available' && styles.filterButtonActive]}
              onPress={() => setFilter('available')}
            >
              <Text style={[styles.filterButtonText, filter === 'available' && styles.filterButtonTextActive]}>Available</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.coursesContainer}>
          {filteredCourses.map((course, index) => {
            const status = enrollmentStatus[course.id] || 'AVAILABLE';
            
            return (
              <View key={course.id || index} style={styles.courseCard}>
                <LinearGradient
                  colors={['rgba(124, 58, 237, 0.3)', 'rgba(59, 130, 246, 0.3)']}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.courseIcon}>
                      <Ionicons name="book" size={24} color={Colors.primary.main} />
                    </View>
                    <View style={styles.courseInfo}>
                      <Text style={styles.courseName}>{course.name}</Text>
                      <Text style={styles.courseCode}>{course.code}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.courseDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="person" size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>Faculty: {course.faculty?.name || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="business" size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>Department: {course.department || 'N/A'}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="school" size={16} color={Colors.text.secondary} />
                      <Text style={styles.detailText}>Semester: {course.semester || 'N/A'}</Text>
                    </View>
                  </View>

                  <View style={styles.statusContainer}>
                    {status === 'ENROLLED' ? (
                      <View style={styles.enrolledBadge}>
                        <Ionicons name="checkmark-circle" size={16} color={Colors.success?.main || '#22c55e'} />
                        <Text style={styles.enrolledText}>Enrolled</Text>
                      </View>
                    ) : status === 'REQUESTED' ? (
                      <View style={styles.pendingBadge}>
                        <Ionicons name="time" size={16} color={Colors.warning?.main || '#f59e0b'} />
                        <Text style={styles.pendingText}>Request Pending</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={styles.requestButton}
                        onPress={() => handleEnrollmentRequest(course)}
                        disabled={loadingRequest === course.id}
                      >
                        {loadingRequest === course.id ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : (
                          <Ionicons name="add-circle" size={16} color="white" />
                        )}
                        <Text style={styles.requestButtonText}>
                          {loadingRequest === course.id ? 'Requesting...' : 'Request Enrollment'}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </LinearGradient>
              </View>
            );
          })}
        </View>

        {filteredCourses.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Courses Found</Text>
            <Text style={styles.emptyMessage}>
              {search ? 'No courses match your search criteria.' : 'No courses available.'}
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
  },
  loadingText: {
    color: Colors.text.primary,
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background.primary,
    padding: 20,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
  },
  errorMessage: {
    color: Colors.text.secondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  retryButton: {
    backgroundColor: Colors.primary.main,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: Colors.text.primary,
    fontWeight: 'bold',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 16,
    paddingVertical: 12,
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterButtonActive: {
    backgroundColor: Colors.primary.main,
    borderColor: Colors.primary.main,
  },
  filterButtonText: {
    color: Colors.text.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: Colors.text.primary,
    fontWeight: 'bold',
  },
  coursesContainer: {
    padding: 20,
    paddingTop: 0,
  },
  courseCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  courseIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  courseCode: {
    fontSize: 14,
    color: Colors.text.secondary,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  courseDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginLeft: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  enrolledText: {
    fontSize: 12,
    color: '#22c55e',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  pendingText: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  requestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary.main,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  requestButtonText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    minHeight: 200,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
});

export default CoursesScreen;
