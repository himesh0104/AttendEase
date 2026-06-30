import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import { cn } from "@/lib/utils";

/**
 * AI Chat Panel — Sliding sidebar chat with memory
 * Accessible from TopNav across all pages
 */
export default function AIChatPanel({ isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [memoryCount, setMemoryCount] = useState(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      loadMemory();
    }
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMemory = async () => {
    try {
      const res = await api.get('/ai/memory');
      if (res.data.success && res.data.memory?.recentMessages?.length > 0) {
        setMessages(res.data.memory.recentMessages.map(m => ({
          role: m.role,
          content: m.content,
          type: m.type,
        })));
        setMemoryCount(res.data.memory.messageCount || 0);
      }
    } catch (e) {
      // Memory load failed silently
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: userMsg.content });
      if (res.data.success) {
        const aiMsg = {
          role: 'assistant',
          content: res.data.response.message,
          type: res.data.response.type,
        };
        setMessages(prev => [...prev, aiMsg]);
        if (res.data.response.memory) {
          setMemoryCount(res.data.response.memory.messageCount || 0);
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        type: 'error',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearMemory = async () => {
    try {
      await api.delete('/ai/memory');
      setMessages([]);
      setMemoryCount(0);
    } catch (e) {
      // ignore
    }
  };

  const quickActions = [
    { label: '🎯 Debarment risk?', msg: 'Will I be debarred?' },
    { label: '🔮 Simulate 5 classes', msg: 'What if I attend next 5 classes?' },
    { label: '📈 My trends', msg: 'Show my attendance trends' },
    { label: '💡 Suggestions', msg: 'How can I improve my attendance?' },
    { label: '📊 Generate report', msg: 'Generate my attendance report' },
    { label: '🧮 Classes needed', msg: 'How many classes do I need to attend?' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[998]"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-[420px] max-w-[90vw] bg-ae-bg-surface/95 backdrop-blur-xl border-l border-ae-border-subtle shadow-glass-md z-[999] flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-ae-border-subtle flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-ae-accent flex items-center justify-center text-base">
                  🤖
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white m-0">
                    AI Copilot
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="text-[10px] text-gray-400">Online</span>
                    {memoryCount > 0 && (
                      <span className="text-[9px] text-ae-accent opacity-70">
                        • 🧠 {memoryCount} msgs
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {memoryCount > 0 && (
                  <button
                    onClick={clearMemory}
                    title="Clear history"
                    className="w-7 h-7 rounded-lg bg-ae-bg-elevated border-none text-gray-400 cursor-pointer text-xs flex items-center justify-center hover:bg-ae-bg-hover hover:text-white transition-colors"
                  >
                    🗑
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-7 h-7 rounded-lg bg-ae-bg-elevated border-none text-gray-400 cursor-pointer text-sm flex items-center justify-center hover:bg-ae-bg-hover hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4 flex flex-col gap-3">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-3">🤖</div>
                  <p className="text-gray-400 text-sm mb-5 leading-relaxed">
                    Hi! I'm your AttendEase AI. Ask me anything about your attendance.
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {quickActions.map((action, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setInput(action.msg)}
                        className="px-3.5 py-2.5 rounded-xl bg-ae-bg-elevated border border-ae-border-subtle text-ae-accent text-xs font-medium cursor-pointer text-left hover:bg-ae-bg-hover transition-colors"
                      >
                        {action.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex",
                    msg.role === 'user' ? "justify-end" : "justify-start"
                  )}
                >
                  <div className={cn(
                    "max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line break-words",
                    msg.role === 'user' 
                      ? "rounded-[14px_14px_4px_14px] bg-ae-accent text-white" 
                      : "rounded-[14px_14px_14px_4px] bg-ae-bg-elevated text-white border border-ae-border-subtle"
                  )}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex"
                >
                  <div className="px-3.5 py-2.5 rounded-[14px_14px_14px_4px] bg-ae-bg-elevated border border-ae-border-subtle flex gap-1">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                        className="w-1.5 h-1.5 rounded-full bg-gray-500"
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick actions (when messages exist) */}
            {messages.length > 0 && (
              <div className="px-4 py-1.5 border-t border-ae-border-subtle flex gap-1 overflow-x-auto">
                {quickActions.slice(0, 3).map((action, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(action.msg)}
                    className="px-2 py-1 rounded-md bg-ae-bg-elevated border border-ae-border-subtle text-gray-400 text-[10px] whitespace-nowrap cursor-pointer hover:bg-ae-bg-hover transition-colors"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="p-4 border-t border-ae-border-subtle flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about your attendance..."
                className="flex-1 bg-ae-bg-base border border-ae-border-subtle rounded-xl px-3.5 py-2.5 text-white text-sm outline-none focus:border-ae-accent transition-colors placeholder:text-gray-500"
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                className={cn(
                  "w-10 h-10 rounded-xl border-none flex items-center justify-center shrink-0 transition-colors text-white text-base",
                  input.trim() ? "bg-ae-accent hover:bg-ae-accent-hover cursor-pointer" : "bg-ae-bg-elevated cursor-not-allowed opacity-50"
                )}
              >
                ↑
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
