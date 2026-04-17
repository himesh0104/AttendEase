import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Dr. Priya Sharma',
    role: 'Head of Department, Computer Science',
    institution: 'Delhi Technical University',
    quote: 'AttendEase reduced our attendance processing time by 80%. The AI predictions helped us identify at-risk students weeks before it became critical.',
    avatar: 'PS',
    color: '#6366F1',
  },
  {
    name: 'Prof. Rajesh Kumar',
    role: 'Associate Professor, Electronics',
    institution: 'IIT Bombay',
    quote: 'The QR-based attendance is brilliant. No more proxy attendance, no more manual registers. It just works — and the analytics are genuinely insightful.',
    avatar: 'RK',
    color: '#22D3EE',
  },
  {
    name: 'Ananya Patel',
    role: 'Final Year Student',
    institution: 'NIT Surat',
    quote: 'The AI Copilot told me exactly how many classes I needed to attend to avoid debarment. It literally saved my semester. Every student needs this.',
    avatar: 'AP',
    color: '#34D399',
  },
  {
    name: 'Dr. Vikram Mehta',
    role: 'Dean of Academics',
    institution: 'BITS Pilani',
    quote: 'We deployed AttendEase across 12 departments. The admin dashboard gives me a bird\'s-eye view I never had before. Truly enterprise-grade.',
    avatar: 'VM',
    color: '#F472B6',
  },
  {
    name: 'Sneha Reddy',
    role: 'Faculty Coordinator',
    institution: 'Jawaharlal Nehru University',
    quote: 'The natural language search is magical. I type "students below 75% in Data Structures" and get instant results. No more spreadsheet nightmares.',
    avatar: 'SR',
    color: '#FBBF24',
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % testimonials.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  // Auto-advance every 6 seconds
  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  const testimonial = testimonials[current];

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 80 : -80,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir) => ({
      x: dir > 0 ? -80 : 80,
      opacity: 0,
    }),
  };

  return (
    <section
      id="testimonials"
      style={{
        position: 'relative',
        zIndex: 10,
        padding: 'clamp(64px, 8vw, 120px) clamp(16px, 4vw, 48px)',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '56px' }}
        >
          <div style={{
            display: 'inline-flex',
            padding: '5px 14px',
            borderRadius: '99px',
            background: 'rgba(244, 114, 182, 0.08)',
            border: '1px solid rgba(244, 114, 182, 0.2)',
            color: '#F9A8D4',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '20px',
          }}>
            Testimonials
          </div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#F8FAFC',
            marginBottom: '16px',
          }}>
            Loved by{' '}
            <span className="gradient-text-magenta">Educators & Students</span>
          </h2>
        </motion.div>

        {/* Testimonial Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{
            position: 'relative',
            background: 'rgba(12, 16, 23, 0.6)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '24px',
            padding: 'clamp(32px, 5vw, 48px)',
            minHeight: '280px',
            overflow: 'hidden',
          }}
        >
          {/* Decorative quote icon */}
          <Quote
            size={80}
            style={{
              position: 'absolute',
              top: '-8px',
              right: '24px',
              color: 'rgba(255, 255, 255, 0.03)',
            }}
          />

          {/* Content area with animation */}
          <div style={{ position: 'relative', minHeight: '200px' }}>
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={current}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ position: 'absolute', inset: 0 }}
              >
                {/* Quote text */}
                <p style={{
                  fontSize: 'clamp(1rem, 2vw, 1.2rem)',
                  color: '#CBD5E1',
                  lineHeight: 1.8,
                  fontStyle: 'italic',
                  marginBottom: '32px',
                  maxWidth: '640px',
                }}>
                  "{testimonial.quote}"
                </p>

                {/* Author info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    background: `${testimonial.color}20`,
                    border: `2px solid ${testimonial.color}40`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: testimonial.color,
                  }}>
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div style={{
                      fontSize: '0.95rem',
                      fontWeight: 600,
                      color: '#F8FAFC',
                      marginBottom: '2px',
                    }}>
                      {testimonial.name}
                    </div>
                    <div style={{
                      fontSize: '0.8rem',
                      color: '#64748B',
                    }}>
                      {testimonial.role} · {testimonial.institution}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '24px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            {/* Dots */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDirection(i > current ? 1 : -1);
                    setCurrent(i);
                  }}
                  style={{
                    width: i === current ? '24px' : '8px',
                    height: '8px',
                    borderRadius: '99px',
                    background: i === current
                      ? testimonials[current].color
                      : 'rgba(255, 255, 255, 0.15)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: i === current ? `0 0 10px ${testimonials[current].color}60` : 'none',
                  }}
                />
              ))}
            </div>

            {/* Arrows */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={prev}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.color = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = '#94A3B8';
                }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={next}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.color = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = '#94A3B8';
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
