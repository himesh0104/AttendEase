import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import Colors from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext';

export default function TabLayout() {
  const { user } = useAuth();
  const role = user?.role;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary.main,
        tabBarInactiveTintColor: Colors.text.muted,
        tabBarStyle: {
          backgroundColor: '#1a1a1a', // Dark theme matching the image
          borderTopColor: 'transparent',
          borderTopWidth: 0,
          height: Platform.OS === 'ios' ? 85 : 65,
          paddingBottom: Platform.OS === 'ios' ? 25 : 10,
          paddingTop: 10,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        headerStyle: {
          backgroundColor: Colors.background.primary,
        },
        headerTintColor: Colors.text.primary,
      }}
    >
      {/* Student-only tabs */}
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "home" : "home-outline"} 
              size={focused ? size + 2 : size} 
              color={color} 
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="courses"
        options={{
          title: 'Courses',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "book" : "book-outline"} 
              size={focused ? size + 2 : size} 
              color={color} 
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="announcements"
        options={{
          title: 'Announcements',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "notifications" : "notifications-outline"} 
              size={focused ? size + 2 : size} 
              color={color} 
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "checkmark-done" : "checkmark-done-outline"} 
              size={focused ? size + 2 : size} 
              color={color} 
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="leave-requests"
        options={{
          title: 'Leave Request',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? "calendar" : "calendar-outline"} 
              size={focused ? size + 2 : size} 
              color={color} 
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />

      {/* AI Chat tab — visible to students */}
      <Tabs.Screen
        name="ai-chat"
        options={{
          title: 'AI Chat',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'sparkles' : 'sparkles-outline'}
              size={focused ? size + 2 : size}
              color={color}
            />
          ),
          headerShown: false,
          href: role === 'STUDENT' ? undefined : null,
        }}
      />

      {/* Faculty-only tab */}
      <Tabs.Screen
        name="faculty"
        options={{
          title: 'Faculty',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'briefcase' : 'briefcase-outline'}
              size={focused ? size + 2 : size}
              color={color}
            />
          ),
          headerShown: false,
          href: role === 'FACULTY' ? undefined : null,
        }}
      />
    </Tabs>
  );
}
