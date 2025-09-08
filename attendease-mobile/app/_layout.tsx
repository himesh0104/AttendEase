import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../contexts/AuthContext';
import { StudentProvider } from '../contexts/StudentContext';
import { FacultyProvider } from '../contexts/FacultyContext';
import Toast from 'react-native-toast-message';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StudentProvider>
        <FacultyProvider>
          <Stack>
            <Stack.Screen
              name="index"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="login"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="signup"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="(tabs)"
              options={{
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="qr-scanner"
              options={{
                title: 'QR Scanner',
                headerStyle: {
                  backgroundColor: '#0f172a',
                },
                headerTintColor: '#f8fafc',
              }}
            />
            <Stack.Screen
              name="leave-request"
              options={{
                title: 'Leave Request',
                headerStyle: {
                  backgroundColor: '#0f172a',
                },
                headerTintColor: '#f8fafc',
              }}
            />
          </Stack>
          <StatusBar style="light" />
          <Toast />
        </FacultyProvider>
      </StudentProvider>
    </AuthProvider>
  );
}
