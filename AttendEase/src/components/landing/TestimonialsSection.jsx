import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Dr. Priya Sharma',
    role: 'Head of Department, Computer Science',
    institution: 'Delhi Technical University',
    quote: 'AttendEase reduced our attendance processing time by 80%. The AI predictions helped us identify at-risk students weeks before it became critical.',
    avatar: 'PS',
  },
  {
    name: 'Prof. Rajesh Kumar',
    role: 'Associate Professor, Electronics',
    institution: 'IIT Bombay',
    quote: 'The QR-based attendance is brilliant. No more proxy attendance, no more manual registers. It just works — and the analytics are genuinely insightful.',
    avatar: 'RK',
  },
  {
    name: 'Ananya Patel',
    role: 'Final Year Student',
    institution: 'NIT Surat',
    quote: 'The AI Copilot told me exactly how many classes I needed to attend to avoid debarment. It literally saved my semester. Every student needs this.',
    avatar: 'AP',
  },
  {
    name: 'Dr. Vikram Mehta',
    role: 'Dean of Academics',
    institution: 'BITS Pilani',
    quote: 'We deployed AttendEase across 12 departments. The admin dashboard gives me a bird\'s-eye view I never had before. Truly enterprise-grade.',
    avatar: 'VM',
  },
  {
    name: 'Sneha Reddy',
    role: 'Faculty Coordinator',
    institution: 'Jawaharlal Nehru University',
    quote: 'The natural language search is magical. I type "students below 75% in Data Structures" and get instant results. No more spreadsheet nightmares.',
    avatar: 'SR',
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % testimonials.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  const testimonial = testimonials[current];

  return (
    <section id="testimonials" className="py-24 bg-ae-bg-base border-t border-ae-border-subtle">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-ae-text-primary mb-4">
            Loved by Educators & Students
          </h2>
        </div>

        {/* Testimonial Card */}
        <div className="relative bg-ae-bg-surface border border-ae-border-subtle rounded-3xl p-8 md:p-12 min-h-[320px] flex flex-col justify-between">
          <Quote
            size={64}
            className="absolute top-8 right-8 text-ae-border-subtle opacity-50"
          />

          {/* Content area */}
          <div className="relative z-10 flex-1">
            <p className="text-xl md:text-2xl text-ae-text-primary leading-relaxed font-medium mb-10 max-w-3xl">
              "{testimonial.quote}"
            </p>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-ae-bg-elevated border border-ae-border-subtle flex items-center justify-center text-sm font-bold text-ae-accent">
                {testimonial.avatar}
              </div>
              <div>
                <div className="text-base font-semibold text-ae-text-primary">
                  {testimonial.name}
                </div>
                <div className="text-sm text-ae-text-secondary">
                  {testimonial.role} · {testimonial.institution}
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-ae-border-subtle">
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === current ? 'w-6 bg-ae-text-primary' : 'w-2 bg-ae-border-subtle hover:bg-ae-text-secondary'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={prev}
                className="w-10 h-10 rounded-full border border-ae-border-subtle flex items-center justify-center text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                className="w-10 h-10 rounded-full border border-ae-border-subtle flex items-center justify-center text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
