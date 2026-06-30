import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, ScrollView, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { studentService } from '../services/api';
import { useStudent } from '../contexts/StudentContext';

const LeaveRequestScreen = () => {
  const router = useRouter();
  const { courses, fetchCourses } = useStudent();
  const [courseId, setCourseId] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [type, setType] = useState('personal');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courses || courses.length === 0) {
      fetchCourses && fetchCourses();
    }
  }, [courses, fetchCourses]);

  const validate = () => {
    if (!courseId) return 'Course is required';
    if (!startDate) return 'Start date is required';
    if (!endDate) return 'End date is required';
    if (!reason) return 'Reason is required';
    if (startDate > endDate) return 'End date must be after start date';
    return '';
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await studentService.submitLeaveRequest({
        courseId,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        reason,
        type,
      });
      Alert.alert('Success', 'Leave request submitted successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to submit leave request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>New Leave Request</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.label}>Course</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={courseId}
          onValueChange={setCourseId}
          style={styles.picker}
        >
          <Picker.Item label="Select course" value="" />
          {courses && courses.map((course: any) => (
            <Picker.Item key={course.id} label={course.name} value={course.id} />
          ))}
        </Picker>
      </View>
      <Text style={styles.label}>Start Date</Text>
      <Button
        title={startDate.toDateString()}
        onPress={() => setShowStartPicker(true)}
      />
      {showStartPicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, date) => {
            setShowStartPicker(false);
            if (date) setStartDate(date);
          }}
        />
      )}
      <Text style={styles.label}>End Date</Text>
      <Button
        title={endDate.toDateString()}
        onPress={() => setShowEndPicker(true)}
      />
      {showEndPicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(_, date) => {
            setShowEndPicker(false);
            if (date) setEndDate(date);
          }}
        />
      )}
      <Text style={styles.label}>Leave Type</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={type}
          onValueChange={setType}
          style={styles.picker}
        >
          <Picker.Item label="Personal" value="personal" />
          <Picker.Item label="Medical" value="medical" />
          <Picker.Item label="Other" value="other" />
        </Picker>
      </View>
      <Text style={styles.label}>Reason</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Enter reason for leave"
        value={reason}
        onChangeText={setReason}
        multiline
        numberOfLines={4}
        maxLength={200}
      />
      <Button
        title={loading ? 'Submitting...' : 'Submit Request'}
        onPress={handleSubmit}
        disabled={loading}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#000000',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    color: '#8E8E93',
    fontWeight: '500',
    marginTop: 16,
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    marginBottom: 8,
  },
  picker: {
    color: '#FFFFFF',
  },
  textInput: {
    backgroundColor: '#1C1C1E',
    color: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  error: {
    color: '#FF3B30',
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default LeaveRequestScreen; 