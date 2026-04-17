import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const floatingElements = [
  { size: 6, x: '10%', y: '20%', delay: 0, duration: 4, color: 'rgba(99, 102, 241, 0.4)' },
  { size: 4, x: '80%', y: '15%', delay: 1, duration: 5, color: 'rgba(139, 92, 246, 0.3)' },
  { size: 8, x: '70%', y: '60%', delay: 2, duration: 6, color: 'rgba(34, 211, 238, 0.25)' },
  { size: 5, x: '20%', y: '70%', delay: 0.5, duration: 4.5, color: 'rgba(244, 114, 182, 0.3)' },
  { size: 3, x: '50%', y: '30%', delay: 1.5, duration: 5.5, color: 'rgba(99, 102, 241, 0.35)' },
  { size: 7, x: '90%', y: '40%', delay: 0.8, duration: 4.8, color: 'rgba(52, 211, 153, 0.2)' },
];

const counterData = [
  { value: '500+', label: 'Institutions' },
  { value: '50K+', label: 'Students' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9★', label: 'Rating' },
];

export default function HeroSection() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.5], [0, -60]);

  return (
    <section
      ref={containerRef}
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        paddingTop: '72px',
      }}
    >
      {/* Background gradient orbs with parallax */}
      <motion.div style={{ y: bgY, position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute',
          top: '5%',
          left: '15%',
          width: '700px',
          height: '700px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          right: '10%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }} />
        <div style={{
          position: 'absolute',
          top: '40%',
          right: '25%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34, 211, 238, 0.08) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }} />
      </motion.div>

      {/* Floating particles */}
      {floatingElements.map((el, i) => (
        <motion.div
          key={i}
          animate={{
            y: [-12, 12, -12],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: el.duration,
            repeat: Infinity,
            delay: el.delay,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: el.x,
            top: el.y,
            width: el.size,
            height: el.size,
            borderRadius: '50%',
            background: el.color,
            boxShadow: `0 0 ${el.size * 3}px ${el.color}`,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Hero content */}
      <motion.div
        style={{ opacity: textOpacity, y: textY }}
      >
        <div style={{
          position: 'relative',
          zIndex: 10,
          maxWidth: '900px',
          margin: '0 auto',
          padding: '0 24px',
          textAlign: 'center',
        }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 18px',
              borderRadius: '99px',
              background: 'rgba(99, 102, 241, 0.08)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              color: '#A5B4FC',
              fontSize: '0.8rem',
              fontWeight: 600,
              marginBottom: '32px',
            }}>
              <Sparkles size={14} style={{ color: '#818CF8' }} />
              AI-Powered Attendance Intelligence
            </div>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              color: '#F8FAFC',
              marginBottom: '24px',
            }}
          >
            Smart Attendance,{' '}
            <br />
            <span
              className="gradient-text-animate"
              style={{
                backgroundSize: '300% 300%',
              }}
            >
              Powered by AI
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(1rem, 2vw, 1.2rem)',
              color: '#94A3B8',
              lineHeight: 1.7,
              maxWidth: '620px',
              margin: '0 auto 40px',
            }}
          >
            Predictive analytics, risk scoring, and intelligent automation
            transform attendance tracking into a seamless, data-driven experience
            for modern institutions.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{
              display: 'flex',
              gap: '16px',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginBottom: '72px',
            }}
          >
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
                Get Started Free
                <ArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <a
                href="#features"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' });
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '16px 36px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#D1D5DB',
                  textDecoration: 'none',
                  fontSize: '1rem',
                  fontWeight: 600,
                  backdropFilter: 'blur(8px)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                  e.currentTarget.style.color = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.color = '#D1D5DB';
                }}
              >
                See How It Works
              </a>
            </motion.div>
          </motion.div>

          {/* Social Proof Counters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1px',
              maxWidth: '640px',
              margin: '0 auto',
              background: 'rgba(255, 255, 255, 0.04)',
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            {counterData.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.1, duration: 0.4 }}
                style={{
                  padding: '20px 12px',
                  textAlign: 'center',
                  background: 'rgba(6, 8, 15, 0.6)',
                }}
              >
                <div style={{
                  fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #6366F1, #A78BFA)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  marginBottom: '4px',
                }}>
                  {item.value}
                </div>
                <div style={{
                  fontSize: '0.75rem',
                  color: '#64748B',
                  fontWeight: 500,
                }}>
                  {item.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '120px',
        background: 'linear-gradient(to top, #06080F, transparent)',
        pointerEvents: 'none',
        zIndex: 5,
      }} />

      {/* Responsive grid override */}
      <style>{`
        @media (max-width: 640px) {
          .hero-counters { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </section>
  );
}
