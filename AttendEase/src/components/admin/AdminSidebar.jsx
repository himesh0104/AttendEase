import React from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import {
  Users, BookOpen, UserCheck, LogOut, Sparkles, CalendarCheck2, Megaphone, BarChart2, LifeBuoy, LayoutDashboard, Settings
} from 'lucide-react';
import { Button } from '../ui/button';

const links = [
  { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5 mr-2" /> },
  { to: '/admin/users', label: 'User Management', icon: <Users className="w-5 h-5 mr-2" /> },
  { to: '/admin/class-course-management', label: 'Class & Course Management', icon: <BookOpen className="w-5 h-5 mr-2" /> },
  { to: '/admin/attendance', label: 'Attendance Oversight', icon: <CalendarCheck2 className="w-5 h-5 mr-2" /> },
  { to: '/admin/requests', label: 'Leave & Enrollment Requests', icon: <UserCheck className="w-5 h-5 mr-2" /> },
  { to: '/admin/announcements', label: 'Announcements & Notifications', icon: <Megaphone className="w-5 h-5 mr-2" /> },
  { to: '/admin/settings', label: 'System Settings & Security', icon: <Settings className="w-5 h-5 mr-2" /> },
  { to: '/admin/analytics', label: 'Analytics & Reports', icon: <BarChart2 className="w-5 h-5 mr-2" /> },
  { to: '/admin/support', label: 'Support & Feedback', icon: <LifeBuoy className="w-5 h-5 mr-2" /> },
];

const AdminSidebar = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <aside className="h-full w-72 bg-gradient-to-b from-indigo-950 via-purple-950 to-pink-950 text-white flex flex-col py-10 px-6 shadow-2xl border-r border-white/10 transition-all duration-300 hover:bg-gradient-to-b hover:from-indigo-900/90 hover:via-purple-900/90 hover:to-pink-900/90">
      <div className="mb-10 flex items-center justify-center">
        <Sparkles className="h-10 w-10 text-white drop-shadow-lg animate-bounce mr-2" aria-label="AttendEase Logo" />
        <span className="text-2xl font-extrabold tracking-tight">AttendEase Admin</span>
      </div>
      <nav className="flex-1 space-y-2">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center px-5 py-3 rounded-xl font-medium transition-all duration-200 hover:bg-white/10 hover:scale-[1.03] ${isActive ? 'bg-white/20 text-purple-200 shadow' : 'text-white'}`
            }
            end
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-10">
        <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 shadow-lg" onClick={handleLogout}>
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar; 