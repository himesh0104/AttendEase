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
      backgroundColor: '#000000',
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
      marginTop: 60,
      marginBottom: 40,
    },
    logoContainer: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#111111',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 20,
      borderWidth: 1,
      borderColor: '#2C2C2E',
    },
    logo: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#ffffff',
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 16,
      color: '#8E8E93',
      textAlign: 'center',
      paddingHorizontal: 20,
    },
    card: {
      backgroundColor: '#111111',
      borderRadius: 16,
      padding: 24,
      width: '100%',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 10,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#ffffff',
      marginBottom: 8,
      textAlign: 'center',
    },
    description: {
      fontSize: 15,
      color: '#8E8E93',
      marginBottom: 30,
      textAlign: 'center',
    },
    roleContainer: {
      flexDirection: 'row',
      backgroundColor: '#1C1C1E',
      borderRadius: 10,
      padding: 4,
      marginBottom: 25,
    },
    roleButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: 8,
      backgroundColor: 'transparent',
    },
    roleButtonActive: {
      backgroundColor: '#3A3A3C',
    },
    roleText: {
      fontSize: 14,
      fontWeight: '500',
      color: '#8E8E93',
      marginLeft: 8,
    },
    roleTextActive: {
      color: '#ffffff',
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
      color: '#EBEBF5',
      fontWeight: '500',
      marginBottom: 8,
    },
    forgotPassword: {
      color: '#0A84FF',
      fontSize: 13,
      fontWeight: '500',
    },
    inputContainer: {
      position: 'relative',
    },
    input: {
      backgroundColor: '#1C1C1E',
      borderWidth: 1,
      borderColor: '#2C2C2E',
      borderRadius: 10,
      padding: 16,
      paddingLeft: 46,
      fontSize: 16,
      color: '#ffffff',
    },
    inputIcon: {
      position: 'absolute',
      left: 16,
      top: 16,
    },
    eyeIcon: {
      position: 'absolute',
      right: 16,
      top: 16,
    },
    button: {
      backgroundColor: '#0A84FF',
      borderRadius: 10,
      padding: 16,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginTop: 10,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    buttonIcon: {
      position: 'absolute',
      right: 20,
    },
    divider: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 25,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: '#2C2C2E',
    },
    dividerText: {
      paddingHorizontal: 15,
      color: '#8E8E93',
      fontSize: 13,
      fontWeight: '500',
    },
    socialButtons: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginBottom: 15,
    },
    socialButton: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: '#1C1C1E',
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 10,
      borderWidth: 1,
      borderColor: '#2C2C2E',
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
      color: '#8E8E93',
      fontSize: 14,
    },
    footerLink: {
      color: '#0A84FF',
      fontWeight: '600',
      fontSize: 14,
    },
  });

  return (
    <View style={styles.container}>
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
                <Ionicons name="finger-print" size={40} color="#0A84FF" />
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
                    size={18} 
                    color={selectedRole === role.value ? '#ffffff' : '#8E8E93'} 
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
                  placeholderTextColor="#8E8E93"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Ionicons name="mail-outline" size={20} color="#8E8E93" style={styles.inputIcon} />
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
                  placeholderTextColor="#8E8E93"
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
                    color="#8E8E93" 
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
    </View>
  );
}