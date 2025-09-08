import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Colors from '../constants/Colors';

type UserRole = 'student' | 'faculty' | 'admin';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student' as UserRole,
    studentId: '',
    facultyId: '',
    department: '',
  });
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    if (formData.role === 'student' && !formData.studentId) {
      Alert.alert('Error', 'Please enter your student ID');
      return;
    }

    if (formData.role === 'faculty' && !formData.facultyId) {
      Alert.alert('Error', 'Please enter your faculty ID');
      return;
    }

    try {
      setLoading(true);
      
      const signupData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role.toUpperCase(),
        studentId: formData.studentId,
        facultyId: formData.facultyId,
        department: formData.department,
      };

      await signup(signupData);
      
      // Navigation will be handled by the AuthContext
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const roles: { key: UserRole; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'student', label: 'Student', icon: 'school' },
    { key: 'faculty', label: 'Faculty', icon: 'person' },
    { key: 'admin', label: 'Admin', icon: 'settings' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={Colors.gradient.background}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
            <View style={styles.logoContainer}>
              <Ionicons name="sparkles" size={40} color={Colors.text.primary} />
            </View>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join AttendEase to manage your attendance</Text>
          </View>

          {/* Signup Card */}
          <Card variant="glass" style={styles.card}>
            <CardHeader>
              <CardTitle style={styles.cardTitle}>Sign Up</CardTitle>
              <CardDescription style={styles.cardDescription}>
                Fill in your details to create your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Role Selection */}
              <View style={styles.roleContainer}>
                <Text style={styles.roleLabel}>Select Role</Text>
                <View style={styles.roleTabs}>
                  {roles.map((role) => (
                    <TouchableOpacity
                      key={role.key}
                      style={[
                        styles.roleTab,
                        formData.role === role.key && styles.activeRoleTab,
                      ]}
                      onPress={() => handleInputChange('role', role.key)}
                    >
                      <Ionicons
                        name={role.icon}
                        size={20}
                        color={formData.role === role.key ? Colors.text.primary : Colors.text.muted}
                      />
                      <Text
                        style={[
                          styles.roleTabText,
                          formData.role === role.key && styles.activeRoleTabText,
                        ]}
                      >
                        {role.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Form */}
              <View style={styles.form}>
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                  leftIcon="person"
                  autoCapitalize="words"
                />

                <Input
                  label="Email Address"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChangeText={(value) => handleInputChange('email', value)}
                  leftIcon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Input
                  label="Password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChangeText={(value) => handleInputChange('password', value)}
                  leftIcon="lock-closed"
                  secureTextEntry
                />

                <Input
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChangeText={(value) => handleInputChange('confirmPassword', value)}
                  leftIcon="lock-closed"
                  secureTextEntry
                />

                {formData.role === 'student' && (
                  <Input
                    label="Student ID"
                    placeholder="Enter your student ID"
                    value={formData.studentId}
                    onChangeText={(value) => handleInputChange('studentId', value)}
                    leftIcon="card"
                    keyboardType="numeric"
                  />
                )}

                {formData.role === 'faculty' && (
                  <>
                    <Input
                      label="Faculty ID"
                      placeholder="Enter your faculty ID"
                      value={formData.facultyId}
                      onChangeText={(value) => handleInputChange('facultyId', value)}
                      leftIcon="card"
                      keyboardType="numeric"
                    />
                    <Input
                      label="Department"
                      placeholder="Enter your department"
                      value={formData.department}
                      onChangeText={(value) => handleInputChange('department', value)}
                      leftIcon="business"
                      autoCapitalize="words"
                    />
                  </>
                )}

                {formData.role === 'admin' && (
                  <Input
                    label="Department"
                    placeholder="Enter your department"
                    value={formData.department}
                    onChangeText={(value) => handleInputChange('department', value)}
                    leftIcon="business"
                    autoCapitalize="words"
                  />
                )}

                <Button
                  title="Create Account"
                  onPress={handleSubmit}
                  loading={loading}
                  style={styles.signupButton}
                />

                <Button
                  title="Back to Login"
                  onPress={() => router.back()}
                  variant="outline"
                  style={styles.loginButton}
                />
              </View>
            </CardContent>
          </Card>

          {/* Footer */}
          <Text style={styles.footer}>
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  content: {
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  backButton: {
    alignSelf: 'flex-start',
    padding: 8,
    marginBottom: 16,
  },
  logoContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.muted,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
  },
  cardTitle: {
    textAlign: 'center',
    color: Colors.text.primary,
  },
  cardDescription: {
    textAlign: 'center',
    color: Colors.text.muted,
  },
  roleContainer: {
    marginBottom: 24,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  roleTabs: {
    flexDirection: 'row',
    backgroundColor: Colors.background.surface,
    borderRadius: 12,
    padding: 4,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  activeRoleTab: {
    backgroundColor: Colors.primary.main,
  },
  roleTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text.muted,
  },
  activeRoleTabText: {
    color: Colors.text.primary,
  },
  form: {
    gap: 16,
  },
  signupButton: {
    marginTop: 8,
  },
  loginButton: {
    marginTop: 8,
  },
  footer: {
    marginTop: 32,
    fontSize: 12,
    color: Colors.text.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default SignupPage; 