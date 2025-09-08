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

const AnnouncementsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [bookmarking, setBookmarking] = useState<{[key: string]: boolean}>({});
  
  const { announcements, loading, error, fetchAnnouncements, bookmarkAnnouncement, unbookmarkAnnouncement } = useStudent();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAnnouncements();
    setRefreshing(false);
  };

  const handleBookmark = async (announcement: any) => {
    setBookmarking(prev => ({ ...prev, [announcement.id]: true }));
    try {
      if ((announcement as any).bookmarked) {
        await unbookmarkAnnouncement(announcement.id);
      } else {
        await bookmarkAnnouncement(announcement.id);
      }
    } catch (error) {
      console.error('Error bookmarking announcement:', error);
      Alert.alert('Error', 'Failed to bookmark announcement');
    } finally {
      setBookmarking(prev => ({ ...prev, [announcement.id]: false }));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.2)',
          borderColor: 'rgba(239, 68, 68, 0.3)',
          textColor: '#fca5a5',
        };
      case 'medium':
        return {
          backgroundColor: 'rgba(245, 158, 11, 0.2)',
          borderColor: 'rgba(245, 158, 11, 0.3)',
          textColor: '#fcd34d',
        };
      default:
        return {
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          borderColor: 'rgba(59, 130, 246, 0.3)',
          textColor: '#93c5fd',
        };
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'warning';
      case 'medium':
        return 'information-circle';
      default:
        return 'information-circle-outline';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      return date.toLocaleDateString();
    } catch {
      return 'Recently';
    }
  };

  // Filter and search logic
  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.title?.toLowerCase().includes(search.toLowerCase()) ||
                         announcement.content?.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'all') return matchesSearch;
    if (filter === 'high') return announcement.priority === 'high' && matchesSearch;
    if (filter === 'bookmarked') return announcement.bookmarked && matchesSearch;
    return matchesSearch;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
        <Text style={styles.loadingText}>Loading announcements...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color={Colors.error?.main || '#ef4444'} />
        <Text style={styles.errorText}>Error loading announcements</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchAnnouncements}>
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
          <Text style={styles.title}>Announcements</Text>
          <Text style={styles.subtitle}>Stay updated with the latest news</Text>
        </View>

        {/* Search and Filter Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Ionicons name="search" size={20} color={Colors.text.muted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search announcements..."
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
              style={[styles.filterButton, filter === 'high' && styles.filterButtonActive]}
              onPress={() => setFilter('high')}
            >
              <Text style={[styles.filterButtonText, filter === 'high' && styles.filterButtonTextActive]}>High Priority</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'bookmarked' && styles.filterButtonActive]}
              onPress={() => setFilter('bookmarked')}
            >
              <Text style={[styles.filterButtonText, filter === 'bookmarked' && styles.filterButtonTextActive]}>Bookmarked</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <View style={styles.announcementsContainer}>
          {filteredAnnouncements.map((announcement, index) => {
            const priorityStyle = getPriorityColor(announcement.priority);
            const priorityIcon = getPriorityIcon(announcement.priority);
            
            return (
              <View key={announcement.id || index} style={styles.announcementCard}>
                <LinearGradient
                  colors={['rgba(124, 58, 237, 0.2)', 'rgba(59, 130, 246, 0.2)']}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.announcementIcon}>
                      <Ionicons name={priorityIcon} size={20} color={priorityStyle.textColor} />
                    </View>
                    <View style={styles.announcementInfo}>
                      <Text style={styles.announcementTitle}>{announcement.title}</Text>
                      <Text style={styles.announcementDate}>
                        {formatDate(announcement?.created_at || announcement?.date)}
                      </Text>
                    </View>
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={styles.bookmarkButton}
                        onPress={() => handleBookmark(announcement)}
                        disabled={bookmarking[announcement.id]}
                      >
                        {bookmarking[announcement.id] ? (
                          <ActivityIndicator size="small" color={Colors.text.muted} />
                        ) : (
                          <Ionicons
                            name={announcement?.bookmarked ? "bookmark" : "bookmark-outline"}
                            size={20}
                            color={announcement?.bookmarked ? Colors.primary.main : Colors.text.muted}
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                  
                  <View 
                    style={[
                      styles.priorityBadge, 
                      { 
                        backgroundColor: priorityStyle.backgroundColor,
                        borderColor: priorityStyle.borderColor 
                      }
                    ]}
                  >
                    <Text style={[styles.priorityText, { color: priorityStyle.textColor }]}>
                      {announcement.priority?.toUpperCase() || 'NORMAL'} PRIORITY
                    </Text>
                  </View>
                  
                  <Text style={styles.announcementContent}>
                    {(announcement as any).message || announcement.content}
                  </Text>
                  
                  <View style={styles.announcementMeta}>
                    <View style={styles.metaRow}>
                      <Ionicons name="person" size={14} color={Colors.text.muted} />
                      <Text style={styles.metaText}>
                        By: {(announcement as any).faculty?.name || announcement.author}
                      </Text>
                    </View>
                    {(announcement as any).course && (
                      <View style={styles.metaRow}>
                        <Ionicons name="book" size={14} color={Colors.text.muted} />
                        <Text style={styles.metaText}>
                          Course: {(announcement as any).course.name || (announcement as any).course}
                        </Text>
                      </View>
                    )}
                  </View>
                </LinearGradient>
              </View>
            );
          })}
        </View>

        {filteredAnnouncements.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-outline" size={64} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Announcements Found</Text>
            <Text style={styles.emptyMessage}>
              {search ? 'No announcements match your search criteria.' : 'There are no announcements at this time.'}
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
  announcementsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  announcementCard: {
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
    marginBottom: 12,
  },
  announcementIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  announcementInfo: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  announcementDate: {
    fontSize: 12,
    color: Colors.text.muted,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookmarkButton: {
    padding: 8,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  announcementContent: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  authorText: {
    fontSize: 12,
    color: Colors.text.muted,
    marginLeft: 4,
  },
  courseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseText: {
    fontSize: 12,
    color: Colors.text.muted,
    marginLeft: 4,
  },
  announcementMeta: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.text.muted,
    marginLeft: 6,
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

export default AnnouncementsScreen;