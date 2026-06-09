'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useLms } from '../context/LmsContext';
import { ThemeToggle } from './ThemeToggle';
import { Bell, Menu, User, LogOut, ChevronDown, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface NavbarProps {
  setMobileOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ setMobileOpen }) => {
  const { currentUser, logout, activities } = useLms();
  const pathname = usePathname();
  const router = useRouter();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  // Compute breadcrumbs
  const getBreadcrumbs = () => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 0) return [{ label: 'Login', path: '/' }];

    return parts.map((part, index) => {
      const path = '/' + parts.slice(0, index + 1).join('/');
      let label = part.charAt(0).toUpperCase() + part.slice(1);
      
      // Customize labels
      if (label === 'My-subjects') label = 'My Subjects';
      if (label === 'My-exams') label = 'My Exams';
      if (label === 'My-grades') label = 'My Grades';
      if (label === 'Teacher') label = 'Teacher Panel';
      if (label === 'Student') label = 'Student Panel';

      return { label, path };
    });
  };

  const breadcrumbs = getBreadcrumbs();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/85 backdrop-blur px-6 shadow-xs">
      {/* Left side: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl border border-border hover:bg-border/40 text-foreground lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumb bread crumbs */}
        <nav className="hidden sm:flex items-center space-x-2 text-sm text-muted font-medium">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.path}>
              {idx > 0 && <span className="text-muted/40 font-normal">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-foreground font-semibold font-display tracking-tight text-base">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="hover:text-foreground hover:underline transition-colors"
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2.5 rounded-xl border border-border bg-card/50 hover:bg-border/50 text-foreground transition relative cursor-pointer"
            aria-label="Open notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-error border border-card ring-1 ring-error/50 animate-pulse" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 rounded-2xl border border-border bg-card shadow-xl p-4 z-50 overflow-hidden">
              <h4 className="font-display font-bold text-sm tracking-tight text-foreground border-b border-border pb-2.5 mb-2.5">
                Recent Activities
              </h4>
              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {activities.length > 0 ? (
                  activities.map((act) => (
                    <div key={act.id} className="flex items-start gap-2.5 text-xs text-foreground/80 hover:bg-muted/5 p-1 rounded transition">
                      <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <div className="flex flex-col gap-0.5">
                        <p>{act.text}</p>
                        <span className="text-[10px] text-muted font-medium">{act.timestamp}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-6 text-xs text-muted">No recent activities.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <span className="h-6 w-[1px] bg-border" />

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-border/30 transition cursor-pointer select-none text-left"
          >
            <img
              src={currentUser.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
              alt={currentUser.name}
              className="h-8.5 w-8.5 rounded-full object-cover border border-border"
            />
            <div className="hidden md:flex flex-col text-xs leading-tight">
              <span className="font-bold text-foreground">{currentUser.name}</span>
              <span className="text-muted capitalize font-medium">{currentUser.role}</span>
            </div>
            <ChevronDown className="hidden md:block h-3.5 w-3.5 text-muted shrink-0" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-52 rounded-2xl border border-border bg-card shadow-xl overflow-hidden py-1 z-50">
              <div className="px-4 py-2.5 border-b border-border bg-muted/5">
                <p className="text-xs font-bold text-foreground leading-none">{currentUser.name}</p>
                <p className="text-[10px] text-muted truncate mt-0.5 leading-none">{currentUser.email}</p>
              </div>

              <Link
                href={currentUser.role === 'teacher' ? '/teacher/settings' : '/student/profile'}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm hover:bg-muted/10 text-foreground transition"
              >
                <User className="h-4 w-4 text-muted" />
                <span>My Profile</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm hover:bg-red-500/10 text-red-500 hover:text-red-400 transition cursor-pointer border-t border-border/60"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
export default Navbar;
