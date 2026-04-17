import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, Zap } from 'lucide-react';

const plans = [
  {
    name: 'Starter',
    desc: 'For small departments getting started with smart attendance.',
    monthlyPrice: 0,
    yearlyPrice: 0,
    badge: null,
    features: [
      'Up to 100 students',
      '3 faculty members',
      'QR attendance scanning',
      'Basic analytics dashboard',
      'Email support',
    ],
    cta: 'Get Started Free',
    ctaStyle: 'ghost',
    highlighted: false,
  },
  {
    name: 'Pro',
    desc: 'For institutions that want AI-powered insights and predictions.',
    monthlyPrice: 999,
    yearlyPrice: 799,
    badge: 'Most Popular',
    features: [
      'Unlimited students',
      'Unlimited faculty',
      'AI Copilot & predictions',
      'Risk scoring & recommendations',
      'Advanced analytics & reports',
      'PDF/CSV export',
      'Priority support',
    ],
    cta: 'Start 14-Day Trial',
    ctaStyle: 'primary',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    desc: 'For large institutions needing full control and customization.',
    monthlyPrice: 4999,
    yearlyPrice: 3999,
    badge: null,
    features: [
      'Everything in Pro',
      'Multi-department support',
      'SSO & custom auth',
      'API access',
      'Custom integrations',
      'Dedicated account manager',
      'SLA guarantee',
      'On-premise option',
    ],
    cta: 'Contact Sales',
    ctaStyle: 'ghost',
    highlighted: false,
  },
];

export default function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(true);

  return (
    <section
      id="pricing"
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
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <div style={{
            display: 'inline-flex',
            padding: '5px 14px',
            borderRadius: '99px',
            background: 'rgba(251, 191, 36, 0.08)',
            border: '1px solid rgba(251, 191, 36, 0.2)',
            color: '#FCD34D',
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '20px',
          }}>
            Pricing
          </div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#F8FAFC',
            marginBottom: '16px',
          }}>
            Simple, Transparent{' '}
            <span className="gradient-text">Pricing</span>
          </h2>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            color: '#64748B',
            maxWidth: '480px',
            margin: '0 auto 32px',
            lineHeight: 1.7,
          }}>
            Start free. Upgrade when your institution grows.
          </p>

          {/* Billing toggle */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '16px',
            padding: '6px',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <button
              onClick={() => setIsAnnual(false)}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                border: 'none',
                background: !isAnnual ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: !isAnnual ? '#A5B4FC' : '#64748B',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                border: 'none',
                background: isAnnual ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: isAnnual ? '#A5B4FC' : '#64748B',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: "'Inter', sans-serif",
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              Annual
              <span style={{
                padding: '2px 8px',
                borderRadius: '99px',
                background: 'rgba(52, 211, 153, 0.15)',
                color: '#34D399',
                fontSize: '0.7rem',
                fontWeight: 700,
              }}>
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px',
          alignItems: 'stretch',
        }}>
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'relative',
                background: plan.highlighted
                  ? 'rgba(99, 102, 241, 0.06)'
                  : 'rgba(12, 16, 23, 0.6)',
                backdropFilter: 'blur(20px)',
                border: plan.highlighted
                  ? '1px solid rgba(99, 102, 241, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '22px',
                padding: '36px 32px',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.3s, box-shadow 0.3s',
                boxShadow: plan.highlighted
                  ? '0 0 40px rgba(99, 102, 241, 0.15)'
                  : 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                if (!plan.highlighted) {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                if (!plan.highlighted) {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                }
              }}
            >
              {/* Badge */}
              {plan.badge && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  padding: '5px 16px',
                  borderRadius: '99px',
                  background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)',
                  whiteSpace: 'nowrap',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <Zap size={12} />
                  {plan.badge}
                </div>
              )}

              {/* Plan name */}
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                color: '#F8FAFC',
                marginBottom: '6px',
              }}>
                {plan.name}
              </h3>
              <p style={{
                fontSize: '0.85rem',
                color: '#64748B',
                marginBottom: '24px',
                lineHeight: 1.6,
              }}>
                {plan.desc}
              </p>

              {/* Price */}
              <div style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '0.95rem', color: '#64748B', fontWeight: 500 }}>₹</span>
                  <motion.span
                    key={isAnnual ? 'annual' : 'monthly'}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      fontSize: '3rem',
                      fontWeight: 800,
                      color: '#F8FAFC',
                      lineHeight: 1,
                      letterSpacing: '-0.03em',
                    }}
                  >
                    {isAnnual ? plan.yearlyPrice : plan.monthlyPrice}
                  </motion.span>
                  {plan.monthlyPrice > 0 && (
                    <span style={{ fontSize: '0.85rem', color: '#64748B' }}>/mo</span>
                  )}
                </div>
                {plan.monthlyPrice === 0 && (
                  <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Free forever</span>
                )}
                {isAnnual && plan.monthlyPrice > 0 && (
                  <span style={{ fontSize: '0.8rem', color: '#34D399' }}>
                    Billed annually · Save ₹{(plan.monthlyPrice - plan.yearlyPrice) * 12}/yr
                  </span>
                )}
              </div>

              {/* Features */}
              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: '0 0 32px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}>
                {plan.features.map((feature, j) => (
                  <li
                    key={j}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.875rem',
                      color: '#94A3B8',
                    }}
                  >
                    <Check
                      size={16}
                      style={{
                        color: plan.highlighted ? '#818CF8' : '#34D399',
                        flexShrink: 0,
                      }}
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* CTA button */}
              <Link
                to={plan.name === 'Enterprise' ? '#' : '/create-account'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '14px 24px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  fontFamily: "'Inter', sans-serif",
                  transition: 'all 0.2s',
                  ...(plan.ctaStyle === 'primary'
                    ? {
                        background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                        color: 'white',
                        border: 'none',
                        boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)',
                      }
                    : {
                        background: 'rgba(255, 255, 255, 0.04)',
                        color: '#94A3B8',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                      }),
                }}
                onMouseEnter={(e) => {
                  if (plan.ctaStyle === 'primary') {
                    e.currentTarget.style.boxShadow = '0 8px 30px rgba(99, 102, 241, 0.4)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  } else {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.color = '#F8FAFC';
                    e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (plan.ctaStyle === 'primary') {
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(99, 102, 241, 0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  } else {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                    e.currentTarget.style.color = '#94A3B8';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  }
                }}
              >
                {plan.cta}
                <ArrowRight size={16} />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
