import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * GitHub-style Attendance Heatmap
 * Shows daily attendance patterns in a grid layout
 */
export default function AttendanceHeatmap({ data = [], weeks = 16 }) {
  const heatmapData = useMemo(() => {
    // Build a map of date → status
    const dateMap = new Map();
    data.forEach(record => {
      const dateKey = new Date(record.date).toISOString().split('T')[0];
      if (!dateMap.has(dateKey)) {
        dateMap.set(dateKey, { present: 0, absent: 0, total: 0 });
      }
      const entry = dateMap.get(dateKey);
      entry.total++;
      if (record.status === 'PRESENT' || record.status === 'present') {
        entry.present++;
      } else {
        entry.absent++;
      }
    });

    // Generate grid for last N weeks (7 rows × N columns)
    const today = new Date();
    const grid = [];

    for (let w = weeks - 1; w >= 0; w--) {
      const weekCells = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (w * 7 + (6 - d)));
        const key = date.toISOString().split('T')[0];
        const record = dateMap.get(key);
        weekCells.push({
          date: key,
          displayDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          present: record?.present || 0,
          absent: record?.absent || 0,
          total: record?.total || 0,
          level: record ? this_getLevel(record.present, record.total) : -1,
        });
      }
      grid.push(weekCells);
    }

    return grid;
  }, [data, weeks]);

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthLabels = useMemo(() => {
    const labels = [];
    const today = new Date();
    for (let w = weeks - 1; w >= 0; w--) {
      const date = new Date(today);
      date.setDate(today.getDate() - w * 7);
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      if (labels.length === 0 || labels[labels.length - 1].label !== month) {
        labels.push({ label: month, col: weeks - 1 - w });
      }
    }
    return labels;
  }, [weeks]);

  const totalPresent = data.filter(d => d.status === 'PRESENT' || d.status === 'present').length;
  const totalRecords = data.length;
  const overallPct = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 10) / 10 : 0;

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
        padding: '24px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#F9FAFB', margin: 0 }}>
            📅 Attendance Heatmap
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#6B7280', margin: '4px 0 0 0' }}>
            {totalPresent} classes attended in {totalRecords} total
          </p>
        </div>
        <div style={{
          padding: '6px 14px',
          borderRadius: '99px',
          background: overallPct >= 75 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          color: overallPct >= 75 ? '#10B981' : '#EF4444',
          fontSize: '0.8rem',
          fontWeight: 600,
        }}>
          {overallPct}%
        </div>
      </div>

      {/* Month labels */}
      <div style={{ display: 'flex', marginLeft: '36px', marginBottom: '4px', gap: '0' }}>
        {monthLabels.map((m, i) => (
          <span
            key={i}
            style={{
              fontSize: '0.65rem',
              color: '#6B7280',
              position: 'relative',
              left: `${m.col * 14}px`,
              whiteSpace: 'nowrap',
            }}
          >
            {m.label}
          </span>
        ))}
      </div>

      {/* Grid with day labels */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {/* Day labels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginRight: '4px' }}>
          {dayLabels.map((day, i) => (
            <span key={i} style={{
              fontSize: '0.6rem',
              color: '#4B5563',
              height: '12px',
              lineHeight: '12px',
              textAlign: 'right',
              width: '24px',
              display: i % 2 === 1 ? 'block' : 'none',
            }}>
              {day}
            </span>
          ))}
        </div>

        {/* Heatmap grid */}
        <div style={{ display: 'flex', gap: '2px', overflow: 'hidden' }}>
          {heatmapData.map((week, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {week.map((cell, di) => (
                <motion.div
                  key={`${wi}-${di}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: (wi * 7 + di) * 0.002, duration: 0.3 }}
                  title={`${cell.displayDate}: ${cell.total > 0 ? `${cell.present}/${cell.total} present` : 'No classes'}`}
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '3px',
                    background: getCellColor(cell.level),
                    cursor: 'default',
                    transition: 'transform 0.15s',
                  }}
                  whileHover={{ scale: 1.8, zIndex: 10 }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '12px', justifyContent: 'flex-end' }}>
        <span style={{ fontSize: '0.6rem', color: '#6B7280' }}>Less</span>
        {[-1, 0, 1, 2, 3].map(level => (
          <div
            key={level}
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '3px',
              background: getCellColor(level),
            }}
          />
        ))}
        <span style={{ fontSize: '0.6rem', color: '#6B7280' }}>More</span>
      </div>
    </motion.div>
  );
}

function this_getLevel(present, total) {
  if (total === 0) return -1;
  const ratio = present / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.7) return 2;
  if (ratio >= 0.4) return 1;
  return 0;
}

function getCellColor(level) {
  switch (level) {
    case 3: return '#10B981';
    case 2: return 'rgba(16, 185, 129, 0.6)';
    case 1: return 'rgba(16, 185, 129, 0.3)';
    case 0: return 'rgba(239, 68, 68, 0.4)';
    default: return 'rgba(255, 255, 255, 0.04)';
  }
}
