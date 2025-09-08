import {Link} from 'react-router-dom';
import { GraduationCap, Users, ChevronRight, Shield, Sparkles } from 'lucide-react';

const HomePage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      {/* Header/Branding */}
      <header className="w-full py-6 flex justify-center items-center">
        <div className="flex items-center space-x-3">
          <Sparkles className="h-10 w-10 text-white drop-shadow-lg animate-bounce" aria-label="AttendEase Logo" />
          <span className="text-3xl font-extrabold text-white tracking-tight drop-shadow-lg">AttendEase</span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
        <div className="text-center animate-fade-in-up">
          <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6 drop-shadow-lg">
            Welcome to <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">AttendEase</span>
          </h1>
          <p className="text-xl md:text-2xl text-purple-200 mb-8 max-w-2xl mx-auto">
            Streamline attendance tracking for students, faculty, and administrators with a modern, intuitive platform.
          </p>
          <a href="#features" className="inline-block px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold shadow-lg hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-200">
            Learn More
          </a>
        </div>

        {/* Login Options */}
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mt-16 w-full animate-fade-in-up delay-100">
          {/* Student Login Card */}
          <Link
            to="/student/login"
            aria-label="Login as Student"
            className="group bg-white/10 backdrop-blur-sm p-8 rounded-xl hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-lg"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-blue-600 rounded-full shadow-md">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-white">Student Portal</h2>
              <p className="text-blue-200">
                Access your attendance records and manage your profile
              </p>
              <span className="mt-4 inline-flex items-center text-blue-300 group-hover:text-blue-100 font-medium">
                Login as Student
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>

          {/* Faculty Login Card */}
          <Link
            to="/faculty/login"
            aria-label="Login as Faculty"
            className="group bg-white/10 backdrop-blur-sm p-8 rounded-xl hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-lg"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-purple-600 rounded-full shadow-md">
                <Users className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-white">Faculty Portal</h2>
              <p className="text-purple-200">
                Manage classes and track student attendance
              </p>
              <span className="mt-4 inline-flex items-center text-purple-300 group-hover:text-purple-100 font-medium">
                Login as Faculty
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>

          {/* Admin Login Card */}
          <Link
            to="/admin/login"
            aria-label="Login as Admin"
            className="group bg-white/10 backdrop-blur-sm p-8 rounded-xl hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-red-400 shadow-lg"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-4 bg-red-600 rounded-full shadow-md">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-semibold text-white">Admin Portal</h2>
              <p className="text-red-200">
                Manage users, departments, and system settings
              </p>
              <span className="mt-4 inline-flex items-center text-red-300 group-hover:text-red-100 font-medium">
                Login as Admin
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        </div>

        {/* Features Section */}
        <section id="features" className="mt-24 text-center animate-fade-in-up delay-200">
          <h2 className="text-3xl font-semibold text-white mb-12">
            Key Features
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-white mb-3">
                Easy Attendance Tracking
              </h3>
              <p className="text-purple-200">
                Quick and efficient attendance marking system
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-white mb-3">
                Real-time Updates
              </h3>
              <p className="text-purple-200">
                Instant attendance status and notifications
              </p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-white mb-3">
                Detailed Analytics
              </h3>
              <p className="text-purple-200">
                Comprehensive attendance reports and insights
              </p>
            </div>
          </div>

          {/* How AttendEase Works */}
          <div className="mt-20 max-w-4xl mx-auto text-left">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">How AttendEase Works</h3>
            <ol className="space-y-6">
              <li className="flex items-start">
                <span className="inline-block w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white font-bold mr-4">1</span>
                <span className="text-purple-100">Students and faculty log in securely to their respective portals.</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block w-8 h-8 flex items-center justify-center rounded-full bg-purple-600 text-white font-bold mr-4">2</span>
                <span className="text-purple-100">Faculty schedule classes and mark attendance using QR codes or manual entry.</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block w-8 h-8 flex items-center justify-center rounded-full bg-pink-600 text-white font-bold mr-4">3</span>
                <span className="text-purple-100">Students view their attendance, receive notifications, and request leaves if needed.</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block w-8 h-8 flex items-center justify-center rounded-full bg-indigo-600 text-white font-bold mr-4">4</span>
                <span className="text-purple-100">Admins manage users, departments, and generate reports for insights.</span>
              </li>
            </ol>
          </div>

          {/* Benefits Section */}
          <div className="mt-20 grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h4 className="text-lg font-semibold text-blue-200 mb-2">For Students</h4>
              <ul className="list-disc list-inside text-purple-100 space-y-1">
                <li>Instant access to attendance records</li>
                <li>Easy leave requests and notifications</li>
                <li>Improved transparency and accountability</li>
              </ul>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h4 className="text-lg font-semibold text-purple-200 mb-2">For Faculty</h4>
              <ul className="list-disc list-inside text-purple-100 space-y-1">
                <li>Quick class scheduling and attendance marking</li>
                <li>Automated analytics and defaulter lists</li>
                <li>Streamlined communication with students</li>
              </ul>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-lg shadow-md">
              <h4 className="text-lg font-semibold text-pink-200 mb-2">For Admins</h4>
              <ul className="list-disc list-inside text-purple-100 space-y-1">
                <li>Centralized user and department management</li>
                <li>Comprehensive reporting tools</li>
                <li>Enhanced data security and compliance</li>
              </ul>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-20 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-6 text-center">Frequently Asked Questions</h3>
            <div className="space-y-6">
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-purple-100 mb-1">Is AttendEase free to use?</h4>
                <p className="text-purple-200">Yes, AttendEase is free for all students and faculty members of participating institutions.</p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-purple-100 mb-1">How secure is my data?</h4>
                <p className="text-purple-200">We use industry-standard encryption and best practices to keep your data safe and private.</p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm p-4 rounded-lg">
                <h4 className="text-lg font-semibold text-purple-100 mb-1">Who can I contact for support?</h4>
                <p className="text-purple-200">You can reach out to your institution's admin or email us at <a href="mailto:support@attendease.com" className="underline text-blue-200">support@attendease.com</a>.</p>
              </div>
            </div>
          </div>

          {/* Contact/Support CTA */}
          <div className="mt-16 text-center">
            <h3 className="text-xl font-semibold text-white mb-2">Need more help or want a demo?</h3>
            <a href="mailto:support@attendease.com" className="inline-block px-6 py-3 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold shadow-lg hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-200">
              Contact Support
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center text-purple-200 text-sm bg-gradient-to-t from-black/30 via-transparent to-transparent mt-auto animate-fade-in-up delay-300">
        &copy; {new Date().getFullYear()} AttendEase. All rights reserved.
      </footer>

      {/* Animations (TailwindCSS custom classes, add to globals.css if not present) */}
      {/*
      .animate-fade-in-up {
        @apply opacity-0 translate-y-8 animate-[fadeInUp_0.8s_ease-out_forwards];
      }
      @keyframes fadeInUp {
        to {
          opacity: 1;
          transform: none;
        }
      }
      */}
    </div>
  );
};

export default HomePage;