import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from "@/lib/utils";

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
      className="h-screen bg-ae-bg-base/80 backdrop-blur-xl border-r border-ae-border-subtle flex flex-col overflow-hidden z-50 relative"
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 min-h-[64px] border-b border-ae-border-subtle",
        collapsed ? "px-4 py-4" : "px-6 py-4"
      )}>
        <motion.div
          whileHover={{ rotate: 10 }}
          className="w-9 h-9 rounded-xl bg-ae-accent flex items-center justify-center text-lg font-bold text-white shrink-0"
        >
          A
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-lg font-bold text-white whitespace-nowrap"
            >
              AttendEase
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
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
              className={cn(
                "w-full flex items-center gap-3 rounded-xl border-none cursor-pointer font-sans text-sm transition-all relative overflow-hidden mb-1",
                collapsed ? "p-3 justify-center" : "px-4 py-2.5 justify-start",
                isActive ? "font-semibold text-white bg-ae-bg-hover" : "font-medium text-gray-400 bg-transparent hover:bg-ae-bg-hover"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/5 rounded-r-md bg-ae-accent"
                />
              )}
              <span className="text-lg shrink-0">{item.icon}</span>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="whitespace-nowrap"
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
      <div className="p-4 border-t border-ae-border-subtle">
        <motion.button
          onClick={onToggle}
          whileTap={{ scale: 0.95 }}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl border-none bg-transparent text-gray-400 text-sm font-sans cursor-pointer hover:bg-ae-bg-hover hover:text-white transition-colors",
            collapsed ? "justify-center" : "justify-start"
          )}
        >
          <span className={cn("text-base transition-transform duration-300", collapsed && "rotate-180")}>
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
