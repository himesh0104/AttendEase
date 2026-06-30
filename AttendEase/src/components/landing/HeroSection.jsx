import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const counterData = [
  { value: '500+', label: 'Institutions' },
  { value: '50K+', label: 'Students' },
  { value: '99.9%', label: 'Uptime' },
  { value: '4.9/5', label: 'Rating' },
];

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 overflow-hidden bg-ae-bg-base">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ae-bg-surface border border-ae-border-subtle text-ae-text-secondary text-xs font-medium mb-8 tracking-wide uppercase">
          AI-Powered Attendance Intelligence
        </div>

        {/* Main headline */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-ae-text-primary mb-6">
          Smart Attendance,<br />
          <span className="text-ae-accent">Powered by AI</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-ae-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
          Predictive analytics, risk scoring, and intelligent automation
          transform attendance tracking into a seamless, data-driven experience
          for modern institutions.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            to="/create-account"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-ae-accent text-white text-base font-medium hover:opacity-90 transition-opacity"
          >
            Get Started Free
            <ArrowRight size={18} />
          </Link>
          <a
            href="#features"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-ae-bg-surface border border-ae-border-subtle text-ae-text-primary text-base font-medium hover:bg-ae-bg-hover transition-colors"
          >
            See How It Works
          </a>
        </div>

        {/* Social Proof Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ae-border-subtle rounded-xl overflow-hidden max-w-3xl mx-auto border border-ae-border-subtle">
          {counterData.map((item, i) => (
            <div
              key={i}
              className="p-6 text-center bg-ae-bg-surface"
            >
              <div className="text-2xl md:text-3xl font-semibold text-ae-text-primary mb-1">
                {item.value}
              </div>
              <div className="text-sm font-medium text-ae-text-tertiary">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
