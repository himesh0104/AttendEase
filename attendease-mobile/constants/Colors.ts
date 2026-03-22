/**
 * AttendEase Premium Color System
 * Matches web dark glassmorphism palette
 */

export default {
  light: {
    text: '#1F2937',
    background: '#F9FAFB',
    tint: '#6366F1',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: '#6366F1',
  },
  dark: {
    text: '#F9FAFB',
    background: '#0B0F19',
    tint: '#A5B4FC',
    tabIconDefault: '#6B7280',
    tabIconSelected: '#A5B4FC',
  },
  // Premium Palette (matching web)
  primary: {
    main: '#6366F1',     // Indigo-500
    light: '#818CF8',    // Indigo-400
    dark: '#4F46E5',     // Indigo-600
    contrast: '#FFFFFF',
  },
  secondary: {
    main: '#8B5CF6',     // Violet-500
    light: '#A78BFA',    // Violet-400
    dark: '#7C3AED',     // Violet-600
    contrast: '#FFFFFF',
  },
  background: {
    primary: '#0B0F19',   // Premium dark
    secondary: '#111827', // Surface
    card: '#1a1f2e',      // Elevated
    surface: '#1e2538',   // Cards
  },
  text: {
    primary: '#F9FAFB',
    secondary: '#9CA3AF',
    muted: '#6B7280',
    disabled: '#4B5563',
    accent: '#A5B4FC',
  },
  border: {
    primary: 'rgba(255, 255, 255, 0.06)',
    secondary: 'rgba(255, 255, 255, 0.1)',
    accent: 'rgba(99, 102, 241, 0.3)',
  },
  success: {
    main: '#10B981',
    light: '#34D399',
    dark: '#059669',
    soft: 'rgba(16, 185, 129, 0.15)',
  },
  error: {
    main: '#EF4444',
    light: '#F87171',
    dark: '#DC2626',
    soft: 'rgba(239, 68, 68, 0.15)',
  },
  warning: {
    main: '#F59E0B',
    light: '#FBBF24',
    dark: '#D97706',
    soft: 'rgba(245, 158, 11, 0.15)',
  },
  info: {
    main: '#3B82F6',
    light: '#60A5FA',
    dark: '#2563EB',
    soft: 'rgba(59, 130, 246, 0.15)',
  },
  gradient: {
    primary: ['#6366F1', '#8B5CF6'],     // Indigo to Violet
    accent: ['#6366F1', '#8B5CF6', '#A78BFA'],
    background: ['#0B0F19', '#111827'],
    card: ['rgba(17, 24, 39, 0.6)', 'rgba(26, 31, 46, 0.6)'],
  },
  glass: {
    background: 'rgba(17, 24, 39, 0.6)',
    border: 'rgba(255, 255, 255, 0.08)',
    shadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  // Risk level colors (for AI Copilot)
  risk: {
    critical: '#EF4444',
    high: '#F59E0B',
    medium: '#3B82F6',
    low: '#10B981',
    safe: '#10B981',
  },
};
