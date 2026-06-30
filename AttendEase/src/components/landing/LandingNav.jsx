import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Pricing', href: '#pricing' },
];

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (e, href) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMobileOpen(false);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-ae-bg-surface/80 backdrop-blur-md border-b border-ae-border-subtle'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-ae-accent flex items-center justify-center text-white font-bold text-lg">
            A
          </div>
          <span className="text-xl font-semibold text-ae-text-primary">
            AttendEase
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="text-sm font-medium text-ae-text-secondary hover:text-ae-text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/login"
            className="text-sm font-medium text-ae-text-secondary hover:text-ae-text-primary transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/create-account"
            className="px-4 py-2 text-sm font-medium bg-ae-accent text-white rounded-md hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-md text-ae-text-secondary hover:bg-ae-bg-hover"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile nav dropdown */}
      {mobileOpen && (
        <div className="md:hidden bg-ae-bg-elevated border-b border-ae-border-subtle p-4 flex flex-col gap-2 shadow-lg">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => scrollToSection(e, link.href)}
              className="px-4 py-3 text-sm font-medium text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover rounded-md transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="h-px bg-ae-border-subtle my-2" />
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="px-4 py-3 text-sm font-medium text-ae-text-secondary hover:text-ae-text-primary hover:bg-ae-bg-hover rounded-md transition-colors"
          >
            Sign In
          </Link>
          <Link
            to="/create-account"
            onClick={() => setMobileOpen(false)}
            className="px-4 py-3 text-sm font-medium bg-ae-accent text-white rounded-md text-center hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </div>
      )}
    </nav>
  );
}
