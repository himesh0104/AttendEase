import { useState } from 'react';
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
    <section id="pricing" className="py-24 bg-ae-bg-base border-t border-ae-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ae-text-primary mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-ae-text-secondary mb-8">
            Start free. Upgrade when your institution grows.
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-2 p-1.5 rounded-lg bg-ae-bg-surface border border-ae-border-subtle">
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2.5 rounded-md text-sm font-medium transition-colors ${
                !isAnnual
                  ? 'bg-ae-bg-elevated text-ae-text-primary shadow-sm'
                  : 'text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isAnnual
                  ? 'bg-ae-bg-elevated text-ae-text-primary shadow-sm'
                  : 'text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover'
              }`}
            >
              Annual
              <span className="px-2 py-0.5 rounded-full bg-ae-accent/10 text-ae-accent text-[10px] font-bold uppercase tracking-wide">
                Save 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl p-8 transition-colors ${
                plan.highlighted
                  ? 'bg-ae-bg-surface border-2 border-ae-accent'
                  : 'bg-ae-bg-surface border border-ae-border-subtle hover:border-ae-border-subtle/80'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-ae-accent text-white text-xs font-bold flex items-center gap-1.5 shadow-sm">
                  <Zap size={14} />
                  {plan.badge}
                </div>
              )}

              {/* Plan name */}
              <h3 className="text-xl font-semibold text-ae-text-primary mb-2">
                {plan.name}
              </h3>
              <p className="text-sm text-ae-text-secondary mb-8 leading-relaxed">
                {plan.desc}
              </p>

              {/* Price */}
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-medium text-ae-text-secondary">₹</span>
                  <span className="text-4xl font-bold text-ae-text-primary tracking-tight">
                    {isAnnual ? plan.yearlyPrice : plan.monthlyPrice}
                  </span>
                  {plan.monthlyPrice > 0 && (
                    <span className="text-sm text-ae-text-secondary">/mo</span>
                  )}
                </div>
                <div className="h-4 mt-1 text-xs text-ae-text-tertiary">
                  {plan.monthlyPrice === 0 ? (
                    'Free forever'
                  ) : isAnnual && plan.monthlyPrice > 0 ? (
                    `Billed annually · Save ₹${(plan.monthlyPrice - plan.yearlyPrice) * 12}/yr`
                  ) : null}
                </div>
              </div>

              {/* Features */}
              <ul className="flex-1 space-y-4 mb-8">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm text-ae-text-secondary">
                    <Check
                      size={18}
                      className={plan.highlighted ? 'text-ae-accent' : 'text-ae-text-tertiary'}
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* CTA button */}
              <Link
                to={plan.name === 'Enterprise' ? '#' : '/create-account'}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-colors ${
                  plan.ctaStyle === 'primary'
                    ? 'bg-ae-accent text-white hover:opacity-90'
                    : 'bg-ae-bg-base border border-ae-border-subtle text-ae-text-primary hover:bg-ae-bg-hover'
                }`}
              >
                {plan.cta}
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
