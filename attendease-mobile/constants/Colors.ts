/**
 * AttendEase Premium Color System
 * Apple HIG inspired neutral theme
 */

export default {
  light: {
    text: '#000000',
    background: '#FFFFFF',
    tint: '#0A84FF',
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#0A84FF',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    tint: '#0A84FF',
    tabIconDefault: '#8E8E93',
    tabIconSelected: '#0A84FF',
  },
  // Premium Palette
  primary: {
    main: '#0A84FF',     // Apple Blue
    light: '#5E5CE6',    // Indigo
    dark: '#0040DD',
    contrast: '#FFFFFF',
  },
  secondary: {
    main: '#8E8E93',     // Neutral
    light: '#C7C7CC',
    dark: '#3A3A3C',
    contrast: '#FFFFFF',
  },
  background: {
    primary: '#000000',   // Pure Black
    secondary: '#0A0A0A', // Subtle background
    card: '#111111',      // Elevated
    surface: '#1C1C1E',   // Higher Elevation
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#EBEBF5', // Secondary label
    muted: '#8E8E93',     // Tertiary label
    disabled: '#3A3A3C',
    accent: '#0A84FF',
  },
  border: {
    primary: '#38383A',
    secondary: '#2C2C2E',
    accent: '#0A84FF',
  },
  success: {
    main: '#34C759',      // Apple Green
    light: '#30D158',
    dark: '#248A3D',
    soft: 'rgba(52, 199, 89, 0.15)',
  },
  error: {
    main: '#FF3B30',      // Apple Red
    light: '#FF453A',
    dark: '#D70015',
    soft: 'rgba(255, 59, 48, 0.15)',
  },
  warning: {
    main: '#FF9F0A',      // Apple Orange
    light: '#FFD60A',
    dark: '#B25000',
    soft: 'rgba(255, 159, 10, 0.15)',
  },
  info: {
    main: '#32ADE6',      // Apple Cyan
    light: '#64D2FF',
    dark: '#0071A4',
    soft: 'rgba(50, 173, 230, 0.15)',
  },
  gradient: {
    primary: ['#000000', '#000000'],     // Removed gradients, keeping shape for compatibility
    accent: ['#0A84FF', '#0A84FF', '#0A84FF'],
    background: ['#000000', '#000000'],
    card: ['#111111', '#111111'],
  },
  glass: {
    background: 'rgba(17, 17, 17, 0.7)',
    border: 'rgba(255, 255, 255, 0.1)',
    shadow: '0 4px 16px rgba(0, 0, 0, 0.5)',
  },
  // Risk level colors (for AI Copilot)
  risk: {
    critical: '#FF3B30',
    high: '#FF9F0A',
    medium: '#32ADE6',
    low: '#34C759',
    safe: '#34C759',
  },
};
