import { motion } from 'framer-motion';
import { UserPlus, QrCode, BarChart3, Shield } from 'lucide-react';

const steps = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Your Institution',
    desc: 'Sign up in 30 seconds, add your departments, and invite faculty members to get started.',
    color: '#6366F1',
    glowColor: 'rgba(99, 102, 241, 0.15)',
  },
  {
    step: '02',
    icon: QrCode,
    title: 'Generate Smart QR Sessions',
    desc: 'Faculty creates time-limited QR codes for each class. Anti-proxy validation ensures authenticity.',
    color: '#22D3EE',
    glowColor: 'rgba(34, 211, 238, 0.15)',
  },
  {
    step: '03',
    icon: BarChart3,
    title: 'AI Analyzes Everything',
    desc: 'Our AI engine detects patterns, predicts risk, and generates actionable recommendations automatically.',
    color: '#34D399',
    glowColor: 'rgba(52, 211, 153, 0.15)',
  },
  {
    step: '04',
    icon: Shield,
    title: 'Take Action & Improve',
    desc: 'Students get personalized recovery plans. Faculty spots at-risk students early. Admins see the full picture.',
    color: '#F472B6',
    glowColor: 'rgba(244, 114, 182, 0.15)',
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      style={{
        position: 'relative',
        zIndex: 10,
        padding: 'clamp(64px, 8vw, 120px) clamp(16px, 4vw, 48px)',
      }}
    >
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '72px' }}
        >
          <div style={{
            display: 'inline-flex',
            padding: '5px 14px',
            borderRadius: '99px',
            background: 'rgba(52, 211, 153, 0.08)',
            border: '1px solid rgba(52, 211, 153, 0.2)',
            color: '#6EE7B7',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '20px',
          }}>
            How It Works
          </div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#F8FAFC',
            marginBottom: '16px',
          }}>
            Up and Running in{' '}
            <span className="gradient-text">Minutes</span>
          </h2>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            color: '#64748B',
            maxWidth: '500px',
            margin: '0 auto',
            lineHeight: 1.7,
          }}>
            Four simple steps to transform how your institution manages attendance.
          </p>
        </motion.div>

        {/* Timeline */}
        <div style={{ position: 'relative' }}>
          {/* Vertical line */}
          <div
            style={{
              position: 'absolute',
              left: '32px',
              top: '40px',
              bottom: '40px',
              width: '2px',
              background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.3) 0%, rgba(244, 114, 182, 0.3) 100%)',
            }}
            className="timeline-line"
          />

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: i * 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    display: 'flex',
                    gap: '24px',
                    alignItems: 'flex-start',
                    position: 'relative',
                  }}
                >
                  {/* Step number circle */}
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '20px',
                    background: step.glowColor,
                    border: `2px solid ${step.color}33`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    position: 'relative',
                    zIndex: 2,
                    boxShadow: `0 0 20px ${step.glowColor}`,
                  }}>
                    <Icon size={24} style={{ color: step.color }} />
                  </div>

                  {/* Content card */}
                  <motion.div
                    whileHover={{ x: 4 }}
                    style={{
                      flex: 1,
                      background: 'rgba(12, 16, 23, 0.5)',
                      backdropFilter: 'blur(16px)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '16px',
                      padding: '24px 28px',
                      transition: 'border-color 0.3s, box-shadow 0.3s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = `${step.color}33`;
                      e.currentTarget.style.boxShadow = `0 0 20px ${step.glowColor}`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '8px',
                    }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: step.color,
                        opacity: 0.6,
                        fontFamily: "'SF Mono', 'Fira Code', monospace",
                      }}>
                        STEP {step.step}
                      </span>
                    </div>
                    <h3 style={{
                      fontSize: '1.1rem',
                      fontWeight: 700,
                      color: '#F8FAFC',
                      marginBottom: '8px',
                    }}>
                      {step.title}
                    </h3>
                    <p style={{
                      fontSize: '0.9rem',
                      color: '#94A3B8',
                      lineHeight: 1.7,
                    }}>
                      {step.desc}
                    </p>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .timeline-line { left: 24px !important; }
        }
      `}</style>
    </section>
  );
}
