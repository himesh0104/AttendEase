import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomePage() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>✨</Text>
      <Text style={styles.title}>AttendEase</Text>
      <Text style={styles.subtitle}>Welcome to the future of attendance management!</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.push('/login')}>
        <Text style={styles.buttonText}>Go to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? 'linear-gradient(135deg, #312e81, #6d28d9, #db2777)' : '#312e81',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logo: {
    fontSize: 40,
    marginBottom: 8,
    color: '#fff',
    textAlign: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#818cf8',
    textAlign: 'center',
  },
  subtitle: {
    color: '#d1d5db',
    textAlign: 'center',
    marginBottom: 32,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
}); 