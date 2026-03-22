import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function MarkAttendance() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [sessionData, setSessionData] = useState(null);

  useEffect(() => {
    if (sessionId) {
      fetchSession();
    }
  }, [sessionId]);

  const fetchSession = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/student/attendance/session/${sessionId}`);
      if (data.success) {
        setSessionData(data.session);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load session');
    } finally {
      setLoading(false);
    }
  };

  const markAttendance = async () => {
    try {
      setLoading(true);
      const { data } = await api.post('/student/attendance/mark', {
        sessionId,
        classId: sessionData?.classId,
      });
      if (data.success) {
        setSuccess(true);
        setTimeout(() => navigate('/student-dashboard'), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  // Success state
  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 24px', fontSize: '2.5rem',
          }}
        >
          ✅
        </motion.div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#F9FAFB', marginBottom: '8px' }}>
          Attendance Marked!
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
          Redirecting to dashboard...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>⚠️</div>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#EF4444', marginBottom: '8px' }}>
          Error
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '24px' }}>{error}</p>
        <button onClick={() => navigate('/student-dashboard')} className="btn-primary">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
          <span className="gradient-text">📷 Mark Attendance</span>
        </h1>
        <p style={{ color: '#6B7280', marginBottom: '32px' }}>
          {sessionId ? 'Confirm your attendance for this session' : 'Scan a QR code or enter session details'}
        </p>
      </motion.div>

      {sessionData ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card"
          style={{ padding: '32px', maxWidth: '500px' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Class</p>
              <p style={{ fontSize: '1rem', fontWeight: 600, color: '#F9FAFB' }}>{sessionData.className || 'N/A'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Faculty</p>
              <p style={{ fontSize: '1rem', fontWeight: 600, color: '#F9FAFB' }}>{sessionData.facultyName || 'N/A'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date & Time</p>
              <p style={{ fontSize: '1rem', fontWeight: 600, color: '#F9FAFB' }}>
                {sessionData.date ? new Date(sessionData.date).toLocaleString() : 'N/A'}
              </p>
            </div>
          </div>
          <motion.button
            onClick={markAttendance}
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-primary"
            style={{ width: '100%', padding: '14px', fontSize: '1rem' }}
          >
            {loading ? 'Processing...' : '✓ Confirm Attendance'}
          </motion.button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: '48px', textAlign: 'center', maxWidth: '500px' }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📷</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#F9FAFB', marginBottom: '8px' }}>
            {loading ? 'Loading session...' : 'Ready to Scan'}
          </h3>
          <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>
            {loading ? 'Fetching session data...' : 'Scan a QR code from your faculty to mark attendance'}
          </p>
        </motion.div>
      )}
    </div>
  );
}