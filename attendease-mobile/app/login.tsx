import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  Image,
  ScrollView,
  Keyboard,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';

type Role = 'student' | 'faculty' | 'admin';

interface RoleOption {
  label: string;
  value: Role;
  icon: keyof typeof Ionicons.glyphMap;
}

const roles: RoleOption[] = [
  { label: 'Student', value: 'student', icon: 'school' },
  { label: 'Faculty', value: 'faculty', icon: 'person' },
  { label: 'Admin', value: 'admin', icon: 'shield' },
];

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const { login, user } = useAuth();
  const router = useRouter();

  const handleSubmit = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Please fill in all fields',
        position: 'bottom',
      });
      return;
    }
    try {
      setLoading(true);
      await login(email, password);
      // Navigation will be handled by the router logic
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Login failed',
        position: 'bottom',
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle keyboard visibility
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      router.replace('/(tabs)/home');
    }
  }, [user, router]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    keyboardView: {
      flex: 1,
    },
    scrollContainer: {
      flexGrow: 1,
      padding: 20,
      paddingBottom: 40,
    },
    header: {
      alignItems: 'center',
      marginTop: 40,
      marginBottom: 40,
    },
    logoContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
    },
    logo: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      color: 'rgba(255, 255, 255, 0.8)',
      textAlign: 'center',
      paddingHorizontal: 20,
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: 24,
      padding: 24,
      width: '100%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 30,
      elevation: 10,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#1a1a2e',
      marginBottom: 8,
      textAlign: 'center',
    },
    description: {
      fontSize: 15,
      color: '#8f8f9d',
      marginBottom: 30,
      textAlign: 'center',
    },
    roleContainer: {
      flexDirection: 'row',
      backgroundColor: '#f8f9ff',
      borderRadius: 12,
      padding: 6,
      marginBottom: 25,
    },
    roleButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: 'transparent',
    },
    roleButtonActive: {
      backgroundColor: '#fff',
      shadowColor: '#6C63FF',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
    roleText: {
      fontSize: 14,
      fontWeight: '500',
      color: '#8f8f9d',
      marginLeft: 8,
    },
    roleTextActive: {
      color: '#6C63FF',
      fontWeight: '600',
    },
    inputGroup: {
      marginBottom: 20,
    },
    passwordHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    inputLabel: {
      fontSize: 14,
      color: '#4a4b6d',
      fontWeight: '600',
    },
    forgotPassword: {
      color: '#6C63FF',
      fontSize: 13,
      fontWeight: '500',
    },
    inputContainer: {
      position: 'relative',
    },
    input: {
      backgroundColor: '#f8f9ff',
      borderWidth: 1.5,
      borderColor: '#e6e7f2',
      borderRadius: 12,
      padding: 16,
      paddingLeft: 50,
      fontSize: 15,
      color: '#1a1a2e',
      fontWeight: '500',
    },
    inputIcon: {
      position: 'absolute',
      left: 20,
      top: 18,
    },
    eyeIcon: {
      position: 'absolute',
      right: 20,
      top: 18,
    },
    button: {
      backgroundColor: '#6C63FF',
      borderRadius: 12,
      padding: 18,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginTop: 10,
      shadowColor: '#6C63FF',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 8,
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    buttonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    buttonIcon: {
      position: 'absolute',
      right: 25,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 25,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: '#e6e7f2',
    },
    dividerText: {
      paddingHorizontal: 15,
      color: '#8f8f9d',
      fontSize: 13,
      fontWeight: '500',
    },
    socialButtons: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: 15,
    },
    socialButton: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: '#f8f9ff',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 10,
      borderWidth: 1,
      borderColor: '#e6e7f2',
    },
    socialIcon: {
      width: 24,
      height: 24,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 25,
    },
    footerText: {
      color: '#8f8f9d',
      fontSize: 14,
    },
    footerLink: {
      color: '#6C63FF',
      fontWeight: '600',
      fontSize: 14,
    },
  });

  return (
    <LinearGradient
      colors={['#6C63FF', '#4A3FBD']}
      style={styles.container}
    >
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          {!isKeyboardVisible && (
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Ionicons name="finger-print" size={40} color="#fff" />
              </View>
              <Text style={styles.logo}>AttendEase</Text>
              <Text style={styles.subtitle}>Smart Attendance Management</Text>
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.description}>Sign in to continue</Text>
            
            <View style={styles.roleContainer}>
              {roles.map((role) => (
                <TouchableOpacity
                  key={role.value}
                  style={[
                    styles.roleButton,
                    selectedRole === role.value && styles.roleButtonActive
                  ]}
                  onPress={() => setSelectedRole(role.value)}
                >
                  <Ionicons 
                    name={role.icon as any} 
                    size={20} 
                    color={selectedRole === role.value ? '#6C63FF' : '#666'} 
                  />
                  <Text 
                    style={[
                      styles.roleText,
                      selectedRole === role.value && styles.roleTextActive
                    ]}
                  >
                    {role.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Ionicons name="mail-outline" size={20} color="#999" style={styles.inputIcon} />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.passwordHeader}>
                <Text style={styles.inputLabel}>Password</Text>
                <TouchableOpacity onPress={() => router.push('/forgot-password')}>
                  <Text style={styles.forgotPassword}>Forgot?</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'} 
                    size={20} 
                    color="#999" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]} 
              onPress={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
              <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton}>
                <Image 
                  source={require('../assets/images/google.png')} 
                  style={styles.socialIcon} 
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButton}>
                <Image 
                  source={require('../assets/images/microsoft.png')} 
                  style={styles.socialIcon} 
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/signup')}>
              <Text style={styles.footerLink}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Toast />
    </LinearGradient>
  );
}