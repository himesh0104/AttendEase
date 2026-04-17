import { motion } from 'framer-motion';
import {
  Brain,
  BarChart3,
  QrCode,
  MessageSquare,
  TrendingUp,
  Target,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Copilot',
    desc: 'Ask "Will I be debarred?" and get real-time predictions with actionable recovery plans.',
    gradient: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    glowColor: 'rgba(99, 102, 241, 0.15)',
    iconColor: '#818CF8',
  },
  {
    icon: BarChart3,
    title: 'Predictive Analytics',
    desc: 'Weighted risk scoring, trend detection, and behavioral analysis powered by intelligent algorithms.',
    gradient: 'linear-gradient(135deg, #06B6D4, #22D3EE)',
    glowColor: 'rgba(34, 211, 238, 0.12)',
    iconColor: '#22D3EE',
  },
  {
    icon: QrCode,
    title: 'Smart QR Sessions',
    desc: 'Time-based QR attendance with anti-proxy validation and real-time anomaly detection.',
    gradient: 'linear-gradient(135deg, #10B981, #34D399)',
    glowColor: 'rgba(52, 211, 153, 0.12)',
    iconColor: '#34D399',
  },
  {
    icon: MessageSquare,
    title: 'Natural Language Search',
    desc: 'Type "Show students below 75%" and instantly get parsed, intelligent query results.',
    gradient: 'linear-gradient(135deg, #EC4899, #F472B6)',
    glowColor: 'rgba(244, 114, 182, 0.12)',
    iconColor: '#F472B6',
  },
  {
    icon: TrendingUp,
    title: 'Insight Engine',
    desc: 'Weekly trends, day-of-week patterns, attendance streaks, and automated anomaly alerts.',
    gradient: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
    glowColor: 'rgba(251, 191, 36, 0.12)',
    iconColor: '#FBBF24',
  },
  {
    icon: Target,
    title: 'Smart Recommendations',
    desc: '"Attend next 3 classes to recover" — personalized, priority-ranked improvement plans.',
    gradient: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
    glowColor: 'rgba(139, 92, 246, 0.12)',
    iconColor: '#A78BFA',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function FeaturesSection() {
  return (
    <section
      id="features"
      style={{
        position: 'relative',
        zIndex: 10,
        padding: 'clamp(64px, 8vw, 120px) clamp(16px, 4vw, 48px)',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 14px',
            borderRadius: '99px',
            background: 'rgba(34, 211, 238, 0.08)',
            border: '1px solid rgba(34, 211, 238, 0.2)',
            color: '#67E8F9',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '20px',
          }}>
            Features
          </div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#F8FAFC',
            marginBottom: '16px',
          }}>
            Everything You Need to{' '}
            <span className="gradient-text">
              Transform Attendance
            </span>
          </h2>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            color: '#64748B',
            maxWidth: '560px',
            margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Powered by intelligent algorithms that learn, predict, and adapt to your institution's unique patterns.
          </p>
        </motion.div>

        {/* Features grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={i}
                variants={cardVariants}
                whileHover={{
                  y: -6,
                  transition: { duration: 0.2 },
                }}
                style={{
                  background: 'rgba(12, 16, 23, 0.6)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '18px',
                  padding: '32px',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'default',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = `${feature.iconColor}33`;
                  e.currentTarget.style.boxShadow = `0 0 30px ${feature.glowColor}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Corner glow */}
                <div
                  style={{
                    position: 'absolute',
                    top: '-40px',
                    right: '-40px',
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${feature.glowColor}, transparent)`,
                    filter: 'blur(30px)',
                    pointerEvents: 'none',
                    opacity: 0.6,
                  }}
                />

                {/* Icon */}
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: feature.glowColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '20px',
                    position: 'relative',
                  }}
                >
                  <Icon size={22} style={{ color: feature.iconColor }} />
                </div>

                {/* Content */}
                <h3 style={{
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  color: '#F8FAFC',
                  marginBottom: '10px',
                }}>
                  {feature.title}
                </h3>
                <p style={{
                  fontSize: '0.9rem',
                  color: '#94A3B8',
                  lineHeight: 1.7,
                }}>
                  {feature.desc}
                </p>

                {/* Bottom gradient line */}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: '32px',
                  right: '32px',
                  height: '2px',
                  background: feature.gradient,
                  opacity: 0,
                  transition: 'opacity 0.3s',
                }}
                  className="feature-card-line"
                />

                <style>{`
                  div:hover > .feature-card-line { opacity: 0.6 !important; }
                `}</style>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
