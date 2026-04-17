import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CTASection() {
  return (
    <section style={{
      position: 'relative',
      zIndex: 10,
      padding: 'clamp(64px, 8vw, 120px) clamp(16px, 4vw, 48px)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          position: 'relative',
          borderRadius: '28px',
          overflow: 'hidden',
        }}
      >
        {/* Background gradient */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.1) 40%, rgba(34, 211, 238, 0.08) 80%, rgba(244, 114, 182, 0.06) 100%)',
          zIndex: 0,
        }} />

        {/* Animated gradient orb */}
        <motion.div
          animate={{
            x: [0, 40, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            top: '-100px',
            right: '-80px',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, transparent 70%)',
            filter: 'blur(60px)',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />

        {/* Border glow */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '28px',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          pointerEvents: 'none',
          zIndex: 2,
        }} />

        {/* Content */}
        <div style={{
          position: 'relative',
          zIndex: 1,
          padding: 'clamp(40px, 6vw, 72px) clamp(32px, 5vw, 64px)',
          textAlign: 'center',
        }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.5 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '99px',
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              color: '#A5B4FC',
              fontSize: '0.8rem',
              fontWeight: 600,
              marginBottom: '24px',
            }}
          >
            <Sparkles size={14} />
            Join 500+ Institutions
          </motion.div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#F8FAFC',
            marginBottom: '16px',
          }}>
            Ready to Transform Your{' '}
            <br className="hidden-mobile" />
            <span className="gradient-text">Attendance System?</span>
          </h2>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            color: '#94A3B8',
            maxWidth: '500px',
            margin: '0 auto 36px',
            lineHeight: 1.7,
          }}>
            Get started in minutes. No credit card required.
            Free plan available forever.
          </p>

          <div style={{
            display: 'flex',
            gap: '16px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/create-account"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '16px 36px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                  color: 'white',
                  textDecoration: 'none',
                  fontSize: '1rem',
                  fontWeight: 700,
                  boxShadow: '0 0 30px rgba(99, 102, 241, 0.4), 0 8px 24px rgba(99, 102, 241, 0.3)',
                  transition: 'box-shadow 0.3s',
                }}
              >
                Start Free Trial
                <ArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <a
                href="#pricing"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#pricing')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '16px 36px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  color: '#D1D5DB',
                  textDecoration: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.color = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.color = '#D1D5DB';
                }}
              >
                View Pricing
              </a>
            </motion.div>
          </div>
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 640px) {
          .hidden-mobile { display: none; }
        }
      `}</style>
    </section>
  );
}
