import React from 'react';
import { motion } from 'framer-motion';

export default function TopNav({ user, onChatToggle }) {
  const greeting = getGreeting();

  return (
    <div className="h-16 px-8 flex items-center justify-between border-b border-ae-border-subtle bg-ae-bg-surface/50 backdrop-blur-xl z-40">
      {/* Left: Greeting */}
      <div>
        <h2 className="text-base font-semibold text-white m-0">
          {greeting}, <span>{user?.name || 'User'}</span>
        </h2>
        <p className="text-xs text-gray-400 m-0">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* AI Assistant Button */}
        <motion.button
          onClick={onChatToggle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-ae-border-subtle bg-ae-bg-elevated text-ae-accent text-sm font-semibold hover:bg-ae-bg-hover transition-colors cursor-pointer"
        >
          <span className="text-base">✨</span>
          AI Assistant
        </motion.button>

        {/* User Avatar */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="w-9 h-9 rounded-full bg-ae-accent flex items-center justify-center text-sm font-bold text-white cursor-pointer"
        >
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </motion.div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
