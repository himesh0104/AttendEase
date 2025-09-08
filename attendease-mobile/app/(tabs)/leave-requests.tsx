import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useStudent } from '../../contexts/StudentContext';
import Colors from '../../constants/Colors';

type LeaveRequestStatus = 'pending' | 'approved' | 'rejected';

const LeaveRequestsScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newRequest, setNewRequest] = useState({
    reason: '',
    startDate: '',
    endDate: '',
  });
  
  const { leaveRequests, loading, error, fetchLeaveRequests, createLeaveRequest } = useStudent();

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLeaveRequests();
    setRefreshing(false);
  };

  const handleCreateRequest = async () => {
    if (!newRequest.reason || !newRequest.startDate || !newRequest.endDate) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (new Date(newRequest.startDate) > new Date(newRequest.endDate)) {
      Alert.alert('Error', 'End date must be after start date');
      return;
    }

    setSubmitting(true);
    try {
      await createLeaveRequest(newRequest);
      setShowCreateModal(false);
      setNewRequest({ reason: '', startDate: '', endDate: '' });
      Alert.alert('Success', 'Leave request submitted successfully');
      fetchLeaveRequests();
    } catch (err) {
      Alert.alert('Error', 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: LeaveRequestStatus) => {
    switch (status) {
      case 'approved':
        return '#22c55e';
      case 'rejected':
        return '#ef4444';
      default:
        return '#f59e0b';
    }
  };

  const getStatusIcon = (status: LeaveRequestStatus) => {
    switch (status) {
      case 'approved':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      default:
        return 'time';
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.main} />
        <Text style={styles.loadingText}>Loading leave requests...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#ef4444" />
        <Text style={styles.errorText}>Error loading leave requests</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchLeaveRequests}>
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
          <Text style={styles.title}>Leave Request</Text>
          <Text style={styles.subtitle}>Manage your leave applications</Text>
        </View>

        <View style={styles.createButtonContainer}>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.createButtonText}>New Request</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.requestsContainer}>
          {leaveRequests.map((request, index) => {
            const statusColor = getStatusColor(request.status);
            const statusIcon = getStatusIcon(request.status);
            
            return (
              <View key={request.id || index} style={styles.requestCard}>
                <LinearGradient
                  colors={['rgba(124, 58, 237, 0.2)', 'rgba(59, 130, 246, 0.2)']}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.requestInfo}>
                      <Text style={styles.requestDates}>
                        {formatDate(request.startDate)} - {formatDate(request.endDate)}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                      <Ionicons name={statusIcon} size={14} color="white" />
                      <Text style={styles.statusText}>{request.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.requestReason}>{request.reason}</Text>
                  
                  <View style={styles.requestMeta}>
                    <View style={styles.metaRow}>
                      <Ionicons name="calendar" size={14} color={Colors.text.muted} />
                      <Text style={styles.requestDate}>
                        Submitted: {formatDate(request.submittedAt)}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>
              </View>
            );
          })}
        </View>

        {leaveRequests.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color={Colors.text.muted} />
            <Text style={styles.emptyTitle}>No Leave Requests</Text>
            <Text style={styles.emptyMessage}>You haven't submitted any leave requests yet.</Text>
          </View>
        )}
      </ScrollView>

      {/* Create Request Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalContainer}>
          <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.modalGradient}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Leave Request</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowCreateModal(false)}
              >
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Start Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.text.muted}
                  value={newRequest.startDate}
                  onChangeText={(text) => setNewRequest(prev => ({ ...prev, startDate: text }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>End Date</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.text.muted}
                  value={newRequest.endDate}
                  onChangeText={(text) => setNewRequest(prev => ({ ...prev, endDate: text }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Reason</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter reason for leave request"
                  placeholderTextColor={Colors.text.muted}
                  value={newRequest.reason}
                  onChangeText={(text) => setNewRequest(prev => ({ ...prev, reason: text }))}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleCreateRequest}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.submitButtonText}>Submit Request</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </LinearGradient>
        </View>
      </Modal>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  loadingText: { color: Colors.text.primary, marginTop: 16, fontSize: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a', padding: 20 },
  errorText: { color: '#ef4444', fontSize: 18, fontWeight: 'bold', marginTop: 16 },
  errorMessage: { color: Colors.text.secondary, fontSize: 14, textAlign: 'center', marginTop: 8 },
  retryButton: { backgroundColor: Colors.primary.main, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, marginTop: 16 },
  retryButtonText: { color: Colors.text.primary, fontWeight: 'bold' },
  header: { padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: Colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: Colors.text.secondary },
  createButtonContainer: { paddingHorizontal: 20, marginBottom: 20 },
  createButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary.main, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  createButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  requestsContainer: { padding: 20, paddingTop: 0 },
  requestCard: { marginBottom: 16, borderRadius: 16, overflow: 'hidden' },
  cardGradient: { padding: 20 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  requestInfo: { flex: 1 },
  requestDates: { fontSize: 16, color: Colors.text.secondary, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 10, color: 'white', fontWeight: 'bold', marginLeft: 4 },
  requestReason: { fontSize: 14, color: Colors.text.secondary, lineHeight: 20, marginBottom: 12 },
  requestMeta: { borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.1)', paddingTop: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  requestDate: { fontSize: 12, color: Colors.text.muted, marginLeft: 6 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: Colors.text.primary, marginTop: 16, marginBottom: 8 },
  emptyMessage: { fontSize: 16, color: Colors.text.secondary, textAlign: 'center' },
  modalContainer: { flex: 1 },
  modalGradient: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.1)' },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: Colors.text.primary },
  closeButton: { padding: 8 },
  modalContent: { flex: 1, padding: 20 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: Colors.text.primary, marginBottom: 8 },
  input: { backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: Colors.text.primary, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  textArea: { height: 100, textAlignVertical: 'top' },
  submitButton: { backgroundColor: Colors.primary.main, paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  submitButtonDisabled: { opacity: 0.6 },
  submitButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});

export default LeaveRequestsScreen; 