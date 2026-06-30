import { UserPlus, QrCode, BarChart3, Shield } from 'lucide-react';

const steps = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Your Institution',
    desc: 'Sign up in 30 seconds, add your departments, and invite faculty members to get started.',
  },
  {
    step: '02',
    icon: QrCode,
    title: 'Generate Smart QR Sessions',
    desc: 'Faculty creates time-limited QR codes for each class. Anti-proxy validation ensures authenticity.',
  },
  {
    step: '03',
    icon: BarChart3,
    title: 'AI Analyzes Everything',
    desc: 'Our AI engine detects patterns, predicts risk, and generates actionable recommendations automatically.',
  },
  {
    step: '04',
    icon: Shield,
    title: 'Take Action & Improve',
    desc: 'Students get personalized recovery plans. Faculty spots at-risk students early. Admins see the full picture.',
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-ae-bg-base border-t border-ae-border-subtle">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ae-text-primary mb-4">
            Up and Running in Minutes
          </h2>
          <p className="text-lg text-ae-text-secondary leading-relaxed">
            Four simple steps to transform how your institution manages attendance.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-8 top-10 bottom-10 w-px bg-ae-border-subtle hidden sm:block" />

          {/* Steps */}
          <div className="flex flex-col gap-12 sm:gap-16">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="relative flex flex-col sm:flex-row gap-6 sm:gap-10 items-start">
                  {/* Step number circle */}
                  <div className="w-16 h-16 rounded-2xl bg-ae-bg-surface border border-ae-border-subtle flex items-center justify-center flex-shrink-0 relative z-10 hidden sm:flex">
                    <Icon size={24} className="text-ae-accent" />
                  </div>

                  {/* Content card */}
                  <div className="flex-1 bg-ae-bg-surface border border-ae-border-subtle rounded-2xl p-8 hover:border-ae-accent/50 transition-colors w-full">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="sm:hidden w-10 h-10 rounded-lg bg-ae-bg-elevated border border-ae-border-subtle flex items-center justify-center">
                        <Icon size={20} className="text-ae-accent" />
                      </div>
                      <span className="text-xs font-semibold text-ae-text-secondary uppercase tracking-wider">
                        Step {step.step}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-ae-text-primary mb-3">
                      {step.title}
                    </h3>
                    <p className="text-ae-text-secondary leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
