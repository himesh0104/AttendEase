import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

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
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(4px)',
              zIndex: 998,
            }}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed',
              right: 0, top: 0, bottom: 0,
              width: '420px',
              maxWidth: '90vw',
              background: 'rgba(11, 15, 25, 0.95)',
              backdropFilter: 'blur(20px)',
              borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
              zIndex: 999,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: 34, height: 34, borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366F1, #4F46E5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem',
                }}>
                  🤖
                </div>
                <div>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#F9FAFB', margin: 0 }}>
                    AI Copilot
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
                    <span style={{ fontSize: '0.65rem', color: '#6B7280' }}>Online</span>
                    {memoryCount > 0 && (
                      <span style={{ fontSize: '0.6rem', color: '#818CF8', opacity: 0.7 }}>
                        • 🧠 {memoryCount} msgs
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {memoryCount > 0 && (
                  <button
                    onClick={clearMemory}
                    title="Clear history"
                    style={{
                      width: 30, height: 30, borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: 'none', color: '#6B7280',
                      cursor: 'pointer', fontSize: '0.7rem',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    🗑
                  </button>
                )}
                <button
                  onClick={onClose}
                  style={{
                    width: 30, height: 30, borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: 'none', color: '#6B7280',
                    cursor: 'pointer', fontSize: '1rem',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1, overflow: 'auto', padding: '16px',
              display: 'flex', flexDirection: 'column', gap: '12px',
            }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', padding: '30px 0' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🤖</div>
                  <p style={{ color: '#9CA3AF', fontSize: '0.85rem', marginBottom: '20px', lineHeight: 1.6 }}>
                    Hi! I'm your AttendEase AI. Ask me anything about your attendance.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {quickActions.map((action, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => setInput(action.msg)}
                        style={{
                          padding: '10px 14px',
                          borderRadius: '10px',
                          background: 'rgba(99, 102, 241, 0.08)',
                          border: '1px solid rgba(99, 102, 241, 0.12)',
                          color: '#818CF8',
                          fontSize: '0.78rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s',
                        }}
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
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div style={{
                    maxWidth: '85%',
                    padding: '10px 14px',
                    borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #6366F1, #4F46E5)'
                      : 'rgba(255, 255, 255, 0.06)',
                    color: '#F9FAFB',
                    fontSize: '0.82rem',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-line',
                    wordBreak: 'break-word',
                  }}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ display: 'flex' }}
                >
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: '14px 14px 14px 4px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    display: 'flex', gap: '4px',
                  }}>
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                        style={{ width: 5, height: 5, borderRadius: '50%', background: '#6B7280' }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick actions (when messages exist) */}
            {messages.length > 0 && (
              <div style={{
                padding: '6px 16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                display: 'flex', gap: '4px', overflowX: 'auto',
              }}>
                {quickActions.slice(0, 3).map((action, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(action.msg)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '6px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                      color: '#6B7280',
                      fontSize: '0.62rem',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{
              padding: '12px 16px',
              borderTop: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex', gap: '8px',
            }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about your attendance..."
                style={{
                  flex: 1,
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#F9FAFB',
                  fontSize: '0.82rem',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.4)'; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; }}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !input.trim()}
                style={{
                  width: 40, height: 40,
                  borderRadius: '10px',
                  background: input.trim()
                    ? 'linear-gradient(135deg, #6366F1, #4F46E5)'
                    : 'rgba(99, 102, 241, 0.15)',
                  border: 'none',
                  color: '#fff',
                  cursor: input.trim() ? 'pointer' : 'default',
                  fontSize: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                }}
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
