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
  },
  {
    icon: BarChart3,
    title: 'Predictive Analytics',
    desc: 'Weighted risk scoring, trend detection, and behavioral analysis powered by intelligent algorithms.',
  },
  {
    icon: QrCode,
    title: 'Smart QR Sessions',
    desc: 'Time-based QR attendance with anti-proxy validation and real-time anomaly detection.',
  },
  {
    icon: MessageSquare,
    title: 'Natural Language Search',
    desc: 'Type "Show students below 75%" and instantly get parsed, intelligent query results.',
  },
  {
    icon: TrendingUp,
    title: 'Insight Engine',
    desc: 'Weekly trends, day-of-week patterns, attendance streaks, and automated anomaly alerts.',
  },
  {
    icon: Target,
    title: 'Smart Recommendations',
    desc: '"Attend next 3 classes to recover" — personalized, priority-ranked improvement plans.',
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-ae-bg-base border-t border-ae-border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ae-text-primary mb-4">
            Everything You Need to Transform Attendance
          </h2>
          <p className="text-lg text-ae-text-secondary leading-relaxed">
            Powered by intelligent algorithms that learn, predict, and adapt to your institution's unique patterns.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={i}
                className="bg-ae-bg-surface border border-ae-border-subtle rounded-2xl p-8 hover:border-ae-accent/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-ae-bg-elevated border border-ae-border-subtle flex items-center justify-center mb-6">
                  <Icon size={24} className="text-ae-accent" />
                </div>
                <h3 className="text-xl font-semibold text-ae-text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-ae-text-secondary leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
