import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-24 bg-ae-bg-base border-t border-ae-border-subtle relative z-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto relative rounded-3xl overflow-hidden bg-ae-bg-surface border border-ae-border-subtle">
        {/* Content */}
        <div className="relative z-10 px-6 py-16 md:py-20 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ae-bg-elevated border border-ae-border-subtle text-ae-text-secondary text-xs font-semibold mb-8">
            <Sparkles size={14} className="text-ae-accent" />
            Join 500+ Institutions
          </div>

          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ae-text-primary mb-6">
            Ready to Transform Your <br className="hidden sm:block" />
            Attendance System?
          </h2>

          <p className="text-lg text-ae-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            Get started in minutes. No credit card required. Free plan available forever.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
            <Link
              to="/create-account"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-ae-accent text-white text-base font-medium hover:opacity-90 transition-opacity w-full sm:w-auto"
            >
              Start Free Trial
              <ArrowRight size={18} />
            </Link>

            <a
              href="#pricing"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-ae-bg-base border border-ae-border-subtle text-ae-text-primary text-base font-medium hover:bg-ae-bg-hover transition-colors w-full sm:w-auto"
            >
              View Pricing
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
