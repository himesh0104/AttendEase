import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';

const menuItems = {
  STUDENT: [
    { icon: '🏠', label: 'Dashboard', path: '/student-dashboard' },
    { icon: '📷', label: 'Mark Attendance', path: '/mark-attendance' },
    { icon: '📊', label: 'Analytics', path: '/analytics' },
    { icon: '🤖', label: 'AI Copilot', path: '/copilot' },
    { icon: '📢', label: 'Announcements', path: '/announcements' },
    { icon: '📝', label: 'Leave Request', path: '/leave-requests' },
    { icon: '💬', label: 'Support', path: '/support' },
  ],
  FACULTY: [
    { icon: '🏠', label: 'Dashboard', path: '/faculty-dashboard' },
    { icon: '📷', label: 'QR Attendance', path: '/mark-attendance' },
    { icon: '📊', label: 'Analytics', path: '/analytics' },
    { icon: '🤖', label: 'AI Copilot', path: '/copilot' },
    { icon: '👥', label: 'Students', path: '/attendance-oversight' },
    { icon: '📢', label: 'Announcements', path: '/announcements' },
  ],
  ADMIN: [
    { icon: '🏠', label: 'Dashboard', path: '/admin-dashboard' },
    { icon: '👥', label: 'User Management', path: '/user-management' },
    { icon: '📊', label: 'Analytics', path: '/analytics' },
    { icon: '🤖', label: 'AI Copilot', path: '/copilot' },
    { icon: '🏫', label: 'Classes', path: '/class-management' },
    { icon: '📋', label: 'Oversight', path: '/attendance-oversight' },
    { icon: '📢', label: 'Announcements', path: '/announcements' },
    { icon: '⚙️', label: 'Settings', path: '/settings' },
  ],
};

export default function Sidebar({ userRole = 'STUDENT', collapsed, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const items = menuItems[userRole] || menuItems.STUDENT;

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        height: '100vh',
        background: 'rgba(17, 24, 39, 0.7)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 50,
        position: 'relative',
      }}
    >
      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 16px' : '20px 24px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        minHeight: '64px',
      }}>
        <motion.div
          whileHover={{ rotate: 10 }}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: 800,
            color: 'white',
            flexShrink: 0,
          }}
        >
          A
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6366F1, #A78BFA)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                whiteSpace: 'nowrap',
              }}
            >
              AttendEase
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        {items.map((item, index) => {
          const isActive = location.pathname === item.path;
          return (
            <motion.button
              key={item.path}
              onClick={() => navigate(item.path)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: collapsed ? '12px 16px' : '10px 16px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: "'Inter', sans-serif",
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#F9FAFB' : '#9CA3AF',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)'
                  : 'transparent',
                marginBottom: '4px',
                transition: 'all 0.15s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 3,
                    height: '60%',
                    borderRadius: '0 4px 4px 0',
                    background: 'linear-gradient(180deg, #6366F1, #8B5CF6)',
                  }}
                />
              )}
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{item.icon}</span>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div style={{
        padding: '16px 12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
      }}>
        <motion.button
          onClick={onToggle}
          whileHover={{ background: 'rgba(255,255,255,0.06)' }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '12px',
            padding: '10px 16px',
            borderRadius: '10px',
            border: 'none',
            background: 'transparent',
            color: '#6B7280',
            fontSize: '0.875rem',
            fontFamily: "'Inter', sans-serif",
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: '1rem', transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}>
            ◀
          </span>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Collapse
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </motion.aside>
  );
}
