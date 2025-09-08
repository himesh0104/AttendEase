import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import Colors from '../constants/Colors';

const { width, height } = Dimensions.get('window');

export default function Index() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      // User is authenticated, redirect to home tab
      router.replace('/(tabs)/home');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#312e81', '#6d28d9', '#db2777']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.loadingContent}>
          <View style={styles.logoContainer}>
            <Ionicons name="sparkles" size={60} color={Colors.text.primary} />
          </View>
          <Text style={styles.appName}>AttendEase</Text>
          <ActivityIndicator size="large" color={Colors.primary.main} style={styles.spinner} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  // Show landing page if user is not authenticated
  if (!user) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={['#312e81', '#6d28d9', '#db2777']}
          style={StyleSheet.absoluteFill}
        />
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="sparkles" size={40} color="white" />
            <Text style={styles.appName}>AttendEase</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>
            Welcome to{' '}
            <Text style={styles.heroTitleGradient}>AttendEase</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Streamline attendance tracking for students, faculty, and administrators with a modern, intuitive platform.
          </Text>
        </View>

        {/* Login Options */}
        <View style={styles.loginOptions}>
          <TouchableOpacity
            style={styles.loginCard}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <View style={styles.cardIconContainer}>
              <Ionicons name="school" size={32} color="white" />
            </View>
            <Text style={styles.cardTitle}>Student Portal</Text>
            <Text style={styles.cardDescription}>
              Access your attendance records and manage your profile
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Get Started</Text>
              <Ionicons name="chevron-forward" size={20} color="#a855f7" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginCard}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <View style={styles.cardIconContainer}>
              <Ionicons name="people" size={32} color="white" />
            </View>
            <Text style={styles.cardTitle}>Faculty Portal</Text>
            <Text style={styles.cardDescription}>
              Manage classes, track attendance, and communicate with students
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Get Started</Text>
              <Ionicons name="chevron-forward" size={20} color="#a855f7" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginCard}
            onPress={() => router.push('/login')}
            activeOpacity={0.8}
          >
            <View style={styles.cardIconContainer}>
              <Ionicons name="shield" size={32} color="white" />
            </View>
            <Text style={styles.cardTitle}>Admin Portal</Text>
            <Text style={styles.cardDescription}>
              Oversee system operations and manage institutional data
            </Text>
            <View style={styles.cardAction}>
              <Text style={styles.cardActionText}>Get Started</Text>
              <Ionicons name="chevron-forward" size={20} color="#a855f7" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}> 2024 AttendEase. All rights reserved.</Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 32,
    marginLeft: 12,
  },
  spinner: {
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.text.muted,
  },
  // Landing page styles
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: 'center',
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  heroTitleGradient: {
    color: '#a855f7',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#e2e8f0',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: width * 0.9,
  },
  loginOptions: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    width: '100%',
  },
  loginCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    backdropFilter: 'blur(10px)',
  },
  cardIconContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#7c3aed',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 16,
  },
  cardAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#a855f7',
  },
  footer: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#94a3b8',
  },
}); 