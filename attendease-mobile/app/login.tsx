import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';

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
  const { login, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      // Redirect to home tab after successful login
      router.replace('/(tabs)/home');
    }
  }, [user, router]);

  const handleSubmit = async () => {
    if (!email || !password) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Please fill in all fields' });
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
      // Navigation will be handled by router logic
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>AttendEase</Text>
      <Text style={styles.subtitle}>Streamline your attendance management</Text>
      <View style={styles.card}>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.description}>Sign in to your account to continue</Text>
        <View style={styles.tabs}>
          {roles.map((role) => (
            <TouchableOpacity
              key={role.value}
              style={[styles.tab, selectedRole === role.value && styles.tabActive]}
              onPress={() => setSelectedRole(role.value)}
            >
              <Text style={[styles.tabText, selectedRole === role.value && styles.tabTextActive]}>{role.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email Address</Text>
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
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#aaa"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Sign in</Text>
          )}
        </TouchableOpacity>
        
        {/* Sign Up Navigation */}
        <View style={styles.signupContainer}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/signup')}>
            <Text style={styles.signupLink}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.footer}>© 2023 AttendEase. All rights reserved.</Text>
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'linear-gradient(135deg, #312e81, #6d28d9, #db2777)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#818cf8',
    marginBottom: 4,
  },
  subtitle: {
    color: '#d1d5db',
    marginBottom: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  description: {
    color: '#a1a1aa',
    marginBottom: 16,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    color: '#a1a1aa',
    fontWeight: 'bold',
  },
  tabTextActive: {
    color: '#fff',
  },
  inputGroup: {
    width: '100%',
    marginBottom: 12,
  },
  inputLabel: {
    color: '#d1d5db',
    marginBottom: 4,
  },
  input: {
    width: '100%',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    color: '#fff',
    fontSize: 16,
  },
  button: {
    width: '100%',
    backgroundColor: '#6366f1',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    color: '#6b7280',
    fontSize: 12,
    marginTop: 16,
  },
  signupContainer: {
    flexDirection: 'row',
    marginTop: 16,
    alignItems: 'center',
  },
  signupText: {
    color: '#a1a1aa',
    fontSize: 14,
  },
  signupLink: {
    color: '#818cf8',
    fontSize: 14,
    fontWeight: 'bold',
  },
}); 