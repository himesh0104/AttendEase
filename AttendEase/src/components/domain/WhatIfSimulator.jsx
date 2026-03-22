import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

/**
 * What-If Simulator — Interactive attendance scenario builder
 * "If I attend next N classes, what happens?"
 */
export default function WhatIfSimulator() {
  const [classesToAttend, setClassesToAttend] = useState(5);
  const [totalUpcoming, setTotalUpcoming] = useState(10);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [batchResults, setBatchResults] = useState(null);
  const [showBatch, setShowBatch] = useState(false);

  const runSimulation = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.post('/ai/simulate', {
        classesToAttend,
        totalUpcoming,
      });
      if (res.data.success) {
        setResult(res.data.simulation);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoading(false);
    }
  }, [classesToAttend, totalUpcoming]);

  const loadBatchSimulation = async () => {
    try {
      const res = await api.post('/ai/simulate/batch');
      if (res.data.success) {
        setBatchResults(res.data.scenarios);
        setShowBatch(true);
      }
    } catch (err) {
      console.error('Batch simulation error:', err);
    }
  };

  // Auto-simulate on slider change (debounced)
  useEffect(() => {
    const timer = setTimeout(runSimulation, 300);
    return () => clearTimeout(timer);
  }, [classesToAttend, totalUpcoming, runSimulation]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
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
      {/* Gradient accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: 'linear-gradient(90deg, #8B5CF6, #6366F1, #3B82F6)',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#F9FAFB', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.3rem' }}>🔮</span> What-If Simulator
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '4px 0 0 0' }}>
            Simulate attendance scenarios to plan ahead
          </p>
        </div>
        <button
          onClick={loadBatchSimulation}
          style={{
            padding: '6px 14px',
            borderRadius: '10px',
            background: 'rgba(99, 102, 241, 0.15)',
            color: '#818CF8',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(99, 102, 241, 0.25)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(99, 102, 241, 0.15)'; }}
        >
          📊 Compare Scenarios
        </button>
      </div>

      {/* Slider Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Classes to attend */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.8rem', color: '#9CA3AF', fontWeight: 500 }}>
              Classes I'll attend
            </label>
            <motion.span
              key={classesToAttend}
              initial={{ scale: 1.3, color: '#818CF8' }}
              animate={{ scale: 1, color: '#F9FAFB' }}
              style={{ fontSize: '0.9rem', fontWeight: 700 }}
            >
              {classesToAttend}
            </motion.span>
          </div>
          <input
            type="range"
            min={0}
            max={totalUpcoming}
            value={classesToAttend}
            onChange={(e) => setClassesToAttend(parseInt(e.target.value))}
            style={{
              width: '100%',
              accentColor: '#6366F1',
              height: '6px',
              cursor: 'pointer',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{ fontSize: '0.65rem', color: '#4B5563' }}>0</span>
            <span style={{ fontSize: '0.65rem', color: '#4B5563' }}>{totalUpcoming}</span>
          </div>
        </div>

        {/* Total upcoming */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '0.8rem', color: '#9CA3AF', fontWeight: 500 }}>
              Total upcoming classes
            </label>
            <motion.span
              key={totalUpcoming}
              initial={{ scale: 1.3, color: '#818CF8' }}
              animate={{ scale: 1, color: '#F9FAFB' }}
              style={{ fontSize: '0.9rem', fontWeight: 700 }}
            >
              {totalUpcoming}
            </motion.span>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            value={totalUpcoming}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setTotalUpcoming(val);
              if (classesToAttend > val) setClassesToAttend(val);
            }}
            style={{
              width: '100%',
              accentColor: '#6366F1',
              height: '6px',
              cursor: 'pointer',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
            <span style={{ fontSize: '0.65rem', color: '#4B5563' }}>1</span>
            <span style={{ fontSize: '0.65rem', color: '#4B5563' }}>30</span>
          </div>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ textAlign: 'center', padding: '20px', color: '#6B7280' }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              style={{
                width: 24, height: 24, margin: '0 auto',
                borderRadius: '50%',
                border: '2px solid rgba(99, 102, 241, 0.2)',
                borderTopColor: '#6366F1',
              }}
            />
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {/* Comparison cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
              {/* Current */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                border: '1px solid rgba(255, 255, 255, 0.05)',
              }}>
                <p style={{ fontSize: '0.7rem', color: '#6B7280', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Current</p>
                <p style={{ fontSize: '1.8rem', fontWeight: 800, color: getStatusColor(result.current?.riskLevel), margin: 0 }}>
                  {result.current?.attendancePct || 0}%
                </p>
                <p style={{ fontSize: '0.7rem', color: '#6B7280', margin: '4px 0 0 0', textTransform: 'capitalize' }}>
                  {result.current?.riskLevel || 'N/A'}
                </p>
              </div>

              {/* Arrow */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                style={{
                  width: 40, height: 40,
                  borderRadius: '50%',
                  background: result.delta?.improved
                    ? 'rgba(16, 185, 129, 0.15)'
                    : 'rgba(239, 68, 68, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                }}
              >
                {result.delta?.improved ? '📈' : '📉'}
              </motion.div>

              {/* Projected */}
              <div style={{
                background: 'rgba(99, 102, 241, 0.08)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                border: '1px solid rgba(99, 102, 241, 0.15)',
              }}>
                <p style={{ fontSize: '0.7rem', color: '#818CF8', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Projected</p>
                <p style={{ fontSize: '1.8rem', fontWeight: 800, color: getStatusColor(result.projected?.riskLevel), margin: 0 }}>
                  {result.projected?.attendancePct || 0}%
                </p>
                <p style={{ fontSize: '0.7rem', color: '#6B7280', margin: '4px 0 0 0', textTransform: 'capitalize' }}>
                  {result.projected?.riskLevel || 'N/A'}
                </p>
              </div>
            </div>

            {/* Recommendation */}
            {result.recommendation && (
              <div style={{
                background: `${getStatusColor(result.projected?.riskLevel)}10`,
                border: `1px solid ${getStatusColor(result.projected?.riskLevel)}25`,
                borderRadius: '12px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px',
              }}>
                <span style={{ fontSize: '1.4rem' }}>{result.recommendation.emoji}</span>
                <p style={{ fontSize: '0.82rem', color: '#D1D5DB', margin: 0, lineHeight: 1.5 }}>
                  {result.recommendation.message}
                </p>
              </div>
            )}

            {/* Threshold info */}
            {result.thresholdAnalysis && (
              <p style={{ fontSize: '0.78rem', color: '#6B7280', margin: '8px 0 0 0', fontStyle: 'italic' }}>
                {result.thresholdAnalysis.message}
              </p>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Batch Comparison */}
      <AnimatePresence>
        {showBatch && batchResults && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ marginTop: '20px', overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: '#F9FAFB', margin: 0 }}>
                📊 Scenario Comparison
              </h4>
              <button
                onClick={() => setShowBatch(false)}
                style={{
                  background: 'none', border: 'none', color: '#6B7280',
                  cursor: 'pointer', fontSize: '0.75rem',
                }}
              >
                Hide ✕
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
              {batchResults.map((scenario, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: '12px',
                    padding: '14px',
                    textAlign: 'center',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  whileHover={{ background: 'rgba(99, 102, 241, 0.08)', borderColor: 'rgba(99, 102, 241, 0.2)' }}
                >
                  <p style={{ fontSize: '0.65rem', color: '#6B7280', margin: '0 0 6px 0' }}>{scenario.scenario}</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 700, color: getStatusColor(scenario.riskLevel), margin: 0 }}>
                    {scenario.attendancePct}%
                  </p>
                  <span style={{
                    fontSize: '0.6rem',
                    padding: '2px 8px',
                    borderRadius: '99px',
                    background: `${getStatusColor(scenario.riskLevel)}20`,
                    color: getStatusColor(scenario.riskLevel),
                    textTransform: 'capitalize',
                    fontWeight: 600,
                  }}>
                    {scenario.riskLevel}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function getStatusColor(level) {
  switch (level) {
    case 'critical': return '#EF4444';
    case 'high': return '#F59E0B';
    case 'medium': return '#3B82F6';
    case 'low': return '#10B981';
    case 'safe': return '#10B981';
    default: return '#6B7280';
  }
}
