import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const roles = [
  { label: 'Student', value: 'student' },
  { label: 'Faculty', value: 'faculty' },
  { label: 'Admin', value: 'admin' },
];

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) {
      // TODO: Navigate to dashboard based on role
      // navigation.navigate(user.role === 'STUDENT' ? 'StudentDashboard' : ...)
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!email || !password) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please fill in all fields' });
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
      // Navigation will be handled by useEffect
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.gradient}>
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Ionicons name="school" size={48} color="#0A84FF" style={{ marginBottom: 8 }} />
          <Text style={styles.logo}>AttendEase</Text>
          <Text style={styles.subtitle}>Streamline your attendance management</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.description}>Sign in to your account to continue</Text>
          <View style={styles.rolesRow}>
            {roles.map((role) => (
              <TouchableOpacity
                key={role.value}
                style={[styles.roleButton, selectedRole === role.value && styles.roleButtonActive]}
                onPress={() => setSelectedRole(role.value)}
              >
                <Ionicons
                  name={role.value === 'student' ? 'school' : role.value === 'faculty' ? 'person' : 'settings'}
                  size={18}
                  color={selectedRole === role.value ? '#FFFFFF' : '#8E8E93'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.roleText, selectedRole === role.value && styles.roleTextActive]}>{role.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail" size={18} color="#8E8E93" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#8E8E93"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed" size={18} color="#8E8E93" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#8E8E93"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color="#8E8E93" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.forgotButton}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.footer}>© 2023 AttendEase. All rights reserved.</Text>
        <Toast />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
    letterSpacing: 1,
  },
  subtitle: {
    color: '#8E8E93',
    marginBottom: 12,
    fontSize: 15,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#111111',
    borderRadius: 16,
    padding: 28,
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  description: {
    color: '#8E8E93',
    marginBottom: 18,
    fontSize: 15,
  },
  rolesRow: {
    flexDirection: 'row',
    marginBottom: 18,
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    overflow: 'hidden',
    width: '100%',
    justifyContent: 'space-between',
    padding: 4,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: 'transparent',
    borderRadius: 8,
    gap: 4,
  },
  roleButtonActive: {
    backgroundColor: '#3A3A3C',
  },
  roleText: {
    color: '#8E8E93',
    fontWeight: '500',
    fontSize: 15,
  },
  roleTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  inputGroup: {
    width: '100%',
    marginBottom: 14,
  },
  inputLabel: {
    color: '#EBEBF5',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  input: {
    flex: 1,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 16,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  forgotText: {
    color: '#0A84FF',
    fontSize: 13,
    fontWeight: '500',
  },
  button: {
    width: '100%',
    backgroundColor: '#0A84FF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 17,
  },
  footer: {
    color: '#3A3A3C',
    fontSize: 12,
    marginTop: 16,
  },
});
