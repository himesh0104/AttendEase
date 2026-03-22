import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import RiskGauge from '../components/domain/RiskGauge';
import WhatIfSimulator from '../components/domain/WhatIfSimulator';

/**
 * Attendance Copilot — THE KILLER FEATURE PAGE
 * AI Chat + What-If Simulator + Risk Analysis
 */
export default function CopilotPage() {
  const [copilotData, setCopilotData] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [memoryStats, setMemoryStats] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    loadCopilot();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const loadCopilot = async () => {
    setLoading(true);
    try {
      const [copilotRes, recsRes, memRes] = await Promise.all([
        api.get('/ai/copilot'),
        api.get('/ai/recommendations'),
        api.get('/ai/memory').catch(() => ({ data: { success: false } })),
      ]);
      if (copilotRes.data.success) setCopilotData(copilotRes.data.copilot);
      if (recsRes.data.success) setRecommendations(recsRes.data.recommendations);
      if (memRes.data.success) {
        setMemoryStats(memRes.data.memory);
        if (memRes.data.memory?.recentMessages?.length > 0) {
          setChatMessages(memRes.data.memory.recentMessages.map(m => ({
            role: m.role,
            content: m.content,
            type: m.type,
          })));
        }
      }
    } catch (err) {
      console.error('Copilot load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = { role: 'user', content: chatInput.trim() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: userMsg.content });
      if (res.data.success) {
        const aiMsg = {
          role: 'assistant',
          content: res.data.response.message,
          type: res.data.response.type,
          data: res.data.response.data,
          memory: res.data.response.memory,
        };
        setChatMessages(prev => [...prev, aiMsg]);
        if (res.data.response.memory) {
          setMemoryStats(res.data.response.memory);
        }
      }
    } catch (err) {
      setChatMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        type: 'error',
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const clearMemory = async () => {
    try {
      await api.delete('/ai/memory');
      setChatMessages([]);
      setMemoryStats(null);
    } catch (err) {
      console.error('Clear memory error:', err);
    }
  };

  const quickActions = [
    { label: '🎯 Will I be debarred?', msg: 'Will I be debarred?' },
    { label: '📈 Show my trends', msg: 'Show my attendance trends' },
    { label: '🔮 What if 5 more classes?', msg: 'What if I attend next 5 classes?' },
    { label: '💡 Recommendations', msg: 'What should I do to improve?' },
    { label: '📊 My report', msg: 'Generate my attendance report' },
    { label: '🧮 Classes needed?', msg: 'How many classes do I need to attend?' },
  ];

  if (loading) {
    return (
      <div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
          <span style={{ background: 'linear-gradient(135deg, #6366F1, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🤖 AI Copilot
          </span>
        </h1>
        <p style={{ color: '#6B7280', marginBottom: '32px' }}>Your AI-powered attendance advisor</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />
          ))}
        </div>
      </div>
    );
  }

  const status = copilotData?.status || {};
  const tabs = [
    { id: 'overview', label: '📊 Overview', icon: '📊' },
    { id: 'chat', label: '💬 AI Chat', icon: '💬' },
    { id: 'simulator', label: '🔮 Simulator', icon: '🔮' },
  ];

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
          <span style={{ background: 'linear-gradient(135deg, #6366F1, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🤖 AI Copilot
          </span>
        </h1>
        <p style={{ color: '#6B7280' }}>Your AI-powered attendance advisor — ask anything, simulate scenarios</p>
      </motion.div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '24px',
        background: 'rgba(17, 24, 39, 0.4)',
        borderRadius: '14px',
        padding: '4px',
        width: 'fit-content',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 20px',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 600,
              transition: 'all 0.2s',
              background: activeTab === tab.id ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
              color: activeTab === tab.id ? '#818CF8' : '#6B7280',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Main Status + Risk Gauge */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '24px', marginBottom: '24px', alignItems: 'start' }}>
              {/* Status Card */}
              <motion.div
                style={{
                  background: 'rgba(17, 24, 39, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '20px',
                  padding: '28px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: `linear-gradient(90deg, ${status.color || '#6366F1'}, transparent)`,
                }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '2.5rem' }}>{status.emoji || '📊'}</span>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: status.color || '#6366F1', margin: 0 }}>
                      {status.label || 'Loading...'}
                    </h2>
                    <p style={{ color: '#9CA3AF', fontSize: '0.82rem', margin: 0 }}>Current Status</p>
                  </div>
                </div>

                {copilotData?.summary && (
                  <p style={{
                    color: '#D1D5DB', fontSize: '0.88rem', lineHeight: 1.7,
                    whiteSpace: 'pre-line', maxWidth: '600px',
                  }}>
                    {copilotData.summary}
                  </p>
                )}
              </motion.div>

              {/* Risk Gauge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  background: 'rgba(17, 24, 39, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '20px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <RiskGauge
                  score={copilotData?.riskScore || 0}
                  level={copilotData?.riskLevel || 'unknown'}
                  size={200}
                />
                <div style={{
                  marginTop: '8px',
                  padding: '4px 14px',
                  borderRadius: '99px',
                  background: `${status.color || '#6366F1'}20`,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: status.color || '#6366F1',
                }}>
                  {copilotData?.currentAttendance || 0}% Attendance
                </div>
              </motion.div>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Attendance', value: `${copilotData?.currentAttendance || 0}%`, icon: '📊', color: '#6366F1' },
                { label: 'Risk Level', value: copilotData?.riskLevel || 'N/A', icon: status.emoji, color: status.color },
                { label: 'Trend', value: copilotData?.trend === 'improving' ? '📈 Improving' : copilotData?.trend === 'declining' ? '📉 Declining' : '➡️ Stable', color: copilotData?.trend === 'improving' ? '#10B981' : copilotData?.trend === 'declining' ? '#EF4444' : '#6B7280' },
                { label: 'Streak', value: `${copilotData?.streaks?.currentStreak || 0} classes`, icon: '🔥', color: '#F59E0B' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="glass-card"
                  style={{ padding: '18px', cursor: 'default' }}
                >
                  <p style={{ fontSize: '0.7rem', color: '#6B7280', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {stat.icon} {stat.label}
                  </p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700, color: stat.color, textTransform: 'capitalize', margin: 0 }}>
                    {stat.value}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Recommendations */}
            {recommendations && recommendations.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px', color: '#F9FAFB' }}>
                  ✨ AI Recommendations
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {recommendations.map((rec, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.1 }}
                      style={{
                        background: 'rgba(17, 24, 39, 0.6)',
                        backdropFilter: 'blur(16px)',
                        border: `1px solid ${rec.priority === 'critical' ? 'rgba(239, 68, 68, 0.3)' : rec.priority === 'high' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 255, 255, 0.08)'}`,
                        borderRadius: '14px',
                        padding: '14px 18px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px',
                      }}
                    >
                      <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{rec.icon}</span>
                      <div>
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#F9FAFB', marginBottom: '4px', margin: '0 0 4px 0' }}>
                          {rec.title}
                        </h4>
                        <p style={{ fontSize: '0.78rem', color: '#9CA3AF', lineHeight: 1.5, margin: 0 }}>
                          {rec.message}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* CHAT TAB */}
        {activeTab === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <div style={{
              background: 'rgba(17, 24, 39, 0.6)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              height: '65vh',
            }}>
              {/* Chat header */}
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#F9FAFB' }}>AI Copilot Chat</span>
                  {memoryStats?.messageCount > 0 && (
                    <span style={{
                      fontSize: '0.65rem', padding: '2px 8px', borderRadius: '99px',
                      background: 'rgba(99, 102, 241, 0.15)', color: '#818CF8',
                    }}>
                      🧠 {memoryStats.messageCount} messages in memory
                    </span>
                  )}
                </div>
                <button
                  onClick={clearMemory}
                  style={{
                    background: 'none', border: 'none', color: '#6B7280',
                    cursor: 'pointer', fontSize: '0.72rem',
                  }}
                >
                  Clear History
                </button>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {chatMessages.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '20px' }}>
                      👋 Ask me anything about your attendance
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                      {quickActions.map((action, i) => (
                        <button
                          key={i}
                          onClick={() => { setChatInput(action.msg); }}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '10px',
                            background: 'rgba(99, 102, 241, 0.1)',
                            border: '1px solid rgba(99, 102, 241, 0.15)',
                            color: '#818CF8',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {chatMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      display: 'flex',
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div style={{
                      maxWidth: '80%',
                      padding: '12px 16px',
                      borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      background: msg.role === 'user'
                        ? 'linear-gradient(135deg, #6366F1, #4F46E5)'
                        : 'rgba(255, 255, 255, 0.06)',
                      color: '#F9FAFB',
                      fontSize: '0.85rem',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-line',
                    }}>
                      {msg.content}
                    </div>
                  </motion.div>
                ))}

                {chatLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: 'flex', justifyContent: 'flex-start' }}
                  >
                    <div style={{
                      padding: '12px 16px',
                      borderRadius: '16px 16px 16px 4px',
                      background: 'rgba(255, 255, 255, 0.06)',
                      display: 'flex',
                      gap: '4px',
                    }}>
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                          style={{ width: 6, height: 6, borderRadius: '50%', background: '#6B7280' }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Quick actions row */}
              {chatMessages.length > 0 && (
                <div style={{
                  padding: '8px 20px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                  display: 'flex',
                  gap: '6px',
                  overflowX: 'auto',
                }}>
                  {quickActions.slice(0, 4).map((action, i) => (
                    <button
                      key={i}
                      onClick={() => { setChatInput(action.msg); }}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.06)',
                        color: '#6B7280',
                        fontSize: '0.68rem',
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
                padding: '14px 20px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                display: 'flex',
                gap: '10px',
              }}>
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask me anything about your attendance..."
                  style={{
                    flex: 1,
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '10px 16px',
                    color: '#F9FAFB',
                    fontSize: '0.85rem',
                    outline: 'none',
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={chatLoading || !chatInput.trim()}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '12px',
                    background: chatInput.trim() ? 'linear-gradient(135deg, #6366F1, #4F46E5)' : 'rgba(99, 102, 241, 0.2)',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: chatInput.trim() ? 'pointer' : 'default',
                    fontSize: '0.85rem',
                    transition: 'all 0.2s',
                  }}
                >
                  Send
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* SIMULATOR TAB */}
        {activeTab === 'simulator' && (
          <motion.div
            key="simulator"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
          >
            <WhatIfSimulator />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
