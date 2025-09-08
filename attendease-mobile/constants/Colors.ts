/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#2f95dc';
const tintColorDark = '#fff';

export default {
  light: {
    text: '#000',
    background: '#fff',
    tint: tintColorLight,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    background: '#000',
    tint: tintColorDark,
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
  },
  // AttendEase Theme Colors
  primary: {
    main: '#7c3aed', // purple-500
    light: '#a855f7', // purple-400
    dark: '#6d28d9', // purple-600
    contrast: '#ffffff',
  },
  secondary: {
    main: '#2563eb', // blue-600
    light: '#3b82f6', // blue-500
    dark: '#1d4ed8', // blue-700
    contrast: '#ffffff',
  },
  background: {
    primary: '#0f172a', // slate-900
    secondary: '#1e293b', // slate-800
    card: '#334155', // slate-700
    surface: '#475569', // slate-600
  },
  text: {
    primary: '#f8fafc', // slate-50
    secondary: '#cbd5e1', // slate-300
    muted: '#94a3b8', // slate-400
    disabled: '#64748b', // slate-500
  },
  border: {
    primary: '#475569', // slate-600
    secondary: '#64748b', // slate-500
    light: '#94a3b8', // slate-400
  },
  success: {
    main: '#10b981', // emerald-500
    light: '#34d399', // emerald-400
    dark: '#059669', // emerald-600
  },
  error: {
    main: '#ef4444', // red-500
    light: '#f87171', // red-400
    dark: '#dc2626', // red-600
  },
  warning: {
    main: '#f59e0b', // amber-500
    light: '#fbbf24', // amber-400
    dark: '#d97706', // amber-600
  },
  info: {
    main: '#3b82f6', // blue-500
    light: '#60a5fa', // blue-400
    dark: '#2563eb', // blue-600
  },
  gradient: {
    primary: ['#7c3aed', '#2563eb'], // purple to blue
    secondary: ['#1e293b', '#334155'], // slate-800 to slate-700
    background: ['#0f172a', '#1e293b', '#334155'], // slate-900 to slate-800 to slate-700
  },
  glass: {
    background: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.1)',
    backdrop: 'blur(10px)',
  },
};
