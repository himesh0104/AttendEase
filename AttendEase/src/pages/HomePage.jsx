import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0B0F19',
      fontFamily: "'Inter', sans-serif",
      overflow: 'hidden',
    }}>
      {/* Background gradient orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '10%', left: '20%', width: '600px', height: '600px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute', bottom: '10%', right: '15%', width: '500px', height: '500px',
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }} />
      </div>

      {/* Nav */}
      <nav style={{
        position: 'relative', zIndex: 10,
        padding: '20px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
      }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', fontWeight: 800, color: 'white',
          }}>A</div>
          <span style={{
            fontSize: '1.2rem', fontWeight: 700,
            background: 'linear-gradient(135deg, #6366F1, #A78BFA)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>AttendEase</span>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Link to="/login" style={{
            padding: '10px 24px', borderRadius: '10px',
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            color: 'white', textDecoration: 'none',
            fontSize: '0.85rem', fontWeight: 600,
            boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}>
            Sign In →
          </Link>
        </motion.div>
      </nav>

      {/* Hero */}
      <div style={{
        position: 'relative', zIndex: 10,
        maxWidth: '900px', margin: '0 auto',
        padding: '100px 32px 60px',
        textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '6px 16px', borderRadius: '99px',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            color: '#A5B4FC', fontSize: '0.8rem', fontWeight: 600,
            marginBottom: '28px',
          }}>
            ✨ AI-Powered Attendance Intelligence
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            fontSize: 'clamp(2.5rem, 5vw, 4rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: '#F9FAFB',
            marginBottom: '24px',
          }}
        >
          Smart Attendance,{' '}
          <span style={{
            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A78BFA 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Powered by AI
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{
            fontSize: '1.15rem',
            color: '#9CA3AF',
            lineHeight: 1.7,
            maxWidth: '600px',
            margin: '0 auto 40px',
          }}
        >
          AttendEase uses predictive analytics, behavioral insights, and intelligent automation to transform attendance management into a seamless, data-driven experience.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <Link to="/create-account" style={{
            padding: '14px 32px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            color: 'white', textDecoration: 'none',
            fontSize: '0.95rem', fontWeight: 600,
            boxShadow: '0 4px 24px rgba(99, 102, 241, 0.4)',
            transition: 'transform 0.2s',
          }}>
            Get Started Free
          </Link>
          <Link to="/login" style={{
            padding: '14px 32px', borderRadius: '12px',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#D1D5DB', textDecoration: 'none',
            fontSize: '0.95rem', fontWeight: 500,
            transition: 'all 0.2s',
          }}>
            Sign In →
          </Link>
        </motion.div>
      </div>

      {/* Features Grid */}
      <div style={{
        position: 'relative', zIndex: 10,
        maxWidth: '1100px', margin: '0 auto',
        padding: '40px 32px 100px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
      }}>
        {[
          { icon: '🤖', title: 'AI Copilot', desc: 'Ask "Will I be debarred?" and get real-time predictions with actionable recovery plans.' },
          { icon: '📊', title: 'Predictive Analytics', desc: 'Weighted risk scoring, trend detection, and behavioral analysis powered by smart math.' },
          { icon: '⚡', title: 'Smart QR Sessions', desc: 'Time-based QR attendance with anti-proxy validation and anomaly detection.' },
          { icon: '💬', title: 'AI Chat Assistant', desc: 'Natural language queries — "Show students below 75%" instantly returns results.' },
          { icon: '📈', title: 'Insight Engine', desc: 'Weekly trends, day-of-week patterns, streaks, and automated anomaly alerts.' },
          { icon: '🎯', title: 'Smart Recommendations', desc: 'Personalized suggestions: "Attend next 3 classes to recover" with priority ranking.' },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
            style={{
              background: 'rgba(17, 24, 39, 0.6)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '16px',
              padding: '28px',
              transition: 'transform 0.2s, border-color 0.2s',
              cursor: 'default',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'; }}
          >
            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '14px' }}>{feature.icon}</span>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F9FAFB', marginBottom: '8px' }}>{feature.title}</h3>
            <p style={{ fontSize: '0.85rem', color: '#9CA3AF', lineHeight: 1.7 }}>{feature.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        position: 'relative', zIndex: 10,
        textAlign: 'center', padding: '40px',
        borderTop: '1px solid rgba(255, 255, 255, 0.04)',
        color: '#4B5563', fontSize: '0.8rem',
      }}>
        © 2024 AttendEase — AI-Powered Attendance Intelligence Platform
      </div>
    </div>
  );
}