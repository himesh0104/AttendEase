import { Link } from 'react-router-dom';

const footerLinks = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'AI Copilot', href: '#features' },
    { label: 'QR Attendance', href: '#features' },
  ],
  Company: [
    { label: 'About Us', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  Resources: [
    { label: 'Documentation', href: '#' },
    { label: 'API Reference', href: '#' },
    { label: 'Help Center', href: '#' },
    { label: 'Status', href: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy', href: '#' },
  ],
};

export default function Footer() {
  const handleAnchor = (e, href) => {
    if (href.startsWith('#') && href.length > 1) {
      e.preventDefault();
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative z-10 bg-ae-bg-base border-t border-ae-border-subtle pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 lg:gap-8 mb-16">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-ae-accent flex items-center justify-center text-white font-bold text-lg">
                A
              </div>
              <span className="text-xl font-semibold text-ae-text-primary">
                AttendEase
              </span>
            </Link>
            <p className="text-sm text-ae-text-secondary leading-relaxed max-w-xs mb-6">
              AI-powered attendance intelligence platform for modern educational institutions.
            </p>
            {/* Social icons placeholder */}
            <div className="flex gap-3">
              {['𝕏', 'in', '◆'].map((icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-md bg-ae-bg-surface border border-ae-border-subtle flex items-center justify-center text-ae-text-secondary text-sm font-semibold hover:bg-ae-bg-hover hover:text-ae-text-primary transition-colors"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="col-span-1">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ae-text-primary mb-4">
                {title}
              </h4>
              <ul className="space-y-3">
                {links.map((link, i) => (
                  <li key={i}>
                    <a
                      href={link.href}
                      onClick={(e) => handleAnchor(e, link.href)}
                      className="text-sm text-ae-text-secondary hover:text-ae-text-primary transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-ae-border-subtle gap-4 text-xs text-ae-text-tertiary">
          <p>
            © {new Date().getFullYear()} AttendEase. All rights reserved.
          </p>
          <p>
            Built with smarter education in mind.
          </p>
        </div>
      </div>
    </footer>
  );
}
