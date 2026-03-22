import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated Risk Gauge — SVG gauge component
 * Shows risk score from 0-100 with animated needle
 */
export default function RiskGauge({ score = 0, level = 'unknown', size = 200 }) {
  const normalizedScore = Math.min(100, Math.max(0, score));
  const angle = (normalizedScore / 100) * 180 - 90; // -90 to 90 degrees

  const config = getConfig(level);

  // Arc path for the gauge background
  const radius = size * 0.38;
  const cx = size / 2;
  const cy = size * 0.55;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      style={{
        width: size,
        height: size * 0.65,
        position: 'relative',
      }}
    >
      <svg viewBox={`0 0 ${size} ${size * 0.65}`} style={{ width: '100%', height: '100%' }}>
        {/* Background arcs (segments) */}
        {[
          { start: -90, end: -54, color: '#10B981' },  // Safe
          { start: -54, end: -18, color: '#3B82F6' },  // Low
          { start: -18, end: 18, color: '#F59E0B' },   // Medium
          { start: 18, end: 54, color: '#EF4444' },    // High
          { start: 54, end: 90, color: '#DC2626' },    // Critical
        ].map((seg, i) => (
          <path
            key={i}
            d={describeArc(cx, cy, radius, seg.start, seg.end)}
            fill="none"
            stroke={seg.color}
            strokeWidth={size * 0.06}
            strokeLinecap="round"
            opacity={0.2}
          />
        ))}

        {/* Active arc up to current score */}
        <motion.path
          d={describeArc(cx, cy, radius, -90, angle)}
          fill="none"
          stroke={config.color}
          strokeWidth={size * 0.06}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />

        {/* Needle */}
        <motion.line
          x1={cx}
          y1={cy}
          x2={cx + Math.cos((angle * Math.PI) / 180) * radius * 0.7}
          y2={cy + Math.sin((angle * Math.PI) / 180) * radius * 0.7}
          stroke={config.color}
          strokeWidth={2.5}
          strokeLinecap="round"
          initial={{ x2: cx, y2: cy }}
          animate={{
            x2: cx + Math.cos((angle * Math.PI) / 180) * radius * 0.7,
            y2: cy + Math.sin((angle * Math.PI) / 180) * radius * 0.7,
          }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
        />

        {/* Center dot */}
        <circle cx={cx} cy={cy} r={size * 0.025} fill={config.color} />

        {/* Score text */}
        <motion.text
          x={cx}
          y={cy - size * 0.08}
          textAnchor="middle"
          fill={config.color}
          fontSize={size * 0.18}
          fontWeight="800"
          fontFamily="'Inter', sans-serif"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          {normalizedScore}
        </motion.text>

        {/* Label text */}
        <text
          x={cx}
          y={cy + size * 0.08}
          textAnchor="middle"
          fill="#6B7280"
          fontSize={size * 0.055}
          fontFamily="'Inter', sans-serif"
          letterSpacing="0.1em"
          style={{ textTransform: 'uppercase' }}
        >
          RISK SCORE
        </text>

        {/* Scale labels */}
        <text x={cx - radius - 10} y={cy + 16} textAnchor="middle" fill="#4B5563" fontSize={size * 0.04} fontFamily="'Inter', sans-serif">0</text>
        <text x={cx} y={cy - radius - 6} textAnchor="middle" fill="#4B5563" fontSize={size * 0.04} fontFamily="'Inter', sans-serif">50</text>
        <text x={cx + radius + 10} y={cy + 16} textAnchor="middle" fill="#4B5563" fontSize={size * 0.04} fontFamily="'Inter', sans-serif">100</text>
      </svg>

      {/* Status badge below gauge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        style={{
          textAlign: 'center',
          marginTop: '-4px',
        }}
      >
        <span style={{
          padding: '4px 16px',
          borderRadius: '99px',
          background: `${config.color}20`,
          color: config.color,
          fontSize: '0.75rem',
          fontWeight: 600,
          letterSpacing: '0.02em',
        }}>
          {config.emoji} {config.label}
        </span>
      </motion.div>
    </motion.div>
  );
}

function getConfig(level) {
  switch (level) {
    case 'critical': return { color: '#EF4444', emoji: '🚨', label: 'Critical Risk' };
    case 'high': return { color: '#F59E0B', emoji: '⚠️', label: 'High Risk' };
    case 'medium': return { color: '#3B82F6', emoji: '📊', label: 'Medium Risk' };
    case 'low': return { color: '#10B981', emoji: '✅', label: 'Low Risk' };
    case 'safe': return { color: '#10B981', emoji: '🛡️', label: 'Safe' };
    default: return { color: '#6B7280', emoji: '❓', label: 'No Data' };
  }
}

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return [
    'M', start.x, start.y,
    'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
  ].join(' ');
}
