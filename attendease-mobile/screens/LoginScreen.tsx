import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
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
    <LinearGradient colors={['#312e81', '#6d28d9', '#db2777']} style={styles.gradient}>
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Ionicons name="school" size={48} color="#fff" style={{ marginBottom: 8 }} />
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
                  color={selectedRole === role.value ? '#fff' : '#a1a1aa'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.roleText, selectedRole === role.value && styles.roleTextActive]}>{role.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail" size={18} color="#a1a1aa" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#aaa"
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
              <Ionicons name="lock-closed" size={18} color="#a1a1aa" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#aaa"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color="#a1a1aa" />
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
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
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
    color: '#fff',
    marginBottom: 2,
    letterSpacing: 1,
  },
  subtitle: {
    color: '#d1d5db',
    marginBottom: 12,
    fontSize: 15,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderRadius: 20,
    padding: 28,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backdropFilter: 'blur(12px)',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  description: {
    color: '#a1a1aa',
    marginBottom: 18,
    fontSize: 15,
  },
  rolesRow: {
    flexDirection: 'row',
    marginBottom: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    overflow: 'hidden',
    width: '100%',
    justifyContent: 'space-between',
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: 'transparent',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.08)',
    gap: 4,
  },
  roleButtonActive: {
    backgroundColor: '#6366f1',
  },
  roleText: {
    color: '#a1a1aa',
    fontWeight: 'bold',
    fontSize: 15,
  },
  roleTextActive: {
    color: '#fff',
  },
  inputGroup: {
    width: '100%',
    marginBottom: 14,
  },
  inputLabel: {
    color: '#d1d5db',
    marginBottom: 4,
    fontSize: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  input: {
    flex: 1,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  forgotText: {
    color: '#818cf8',
    fontSize: 13,
    fontWeight: 'bold',
  },
  button: {
    width: '100%',
    backgroundColor: 'linear-gradient(90deg, #6366f1, #db2777)',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#6366f1',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
    letterSpacing: 0.5,
  },
  footer: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 16,
  },
});
