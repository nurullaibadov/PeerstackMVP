'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLms } from '../context/LmsContext';
import { Logo } from './Logo';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  ClipboardList,
  Trophy,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { currentUser, logout } = useLms();
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  if (!currentUser) return null;

  const role = currentUser.role;

  const teacherLinks = [
    { name: 'Dashboard', path: '/teacher', icon: LayoutDashboard },
    { name: 'Students', path: '/teacher/students', icon: Users },
    { name: 'Subjects', path: '/teacher/subjects', icon: BookOpen },
    { name: 'Exams', path: '/teacher/exams', icon: Calendar },
    { name: 'Grades', path: '/teacher/grades', icon: ClipboardList },
    { name: 'Leaderboard', path: '/teacher/leaderboard', icon: Trophy },
    { name: 'Settings', path: '/teacher/settings', icon: Settings },
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'My Subjects', path: '/student/my-subjects', icon: BookOpen },
    { name: 'My Exams', path: '/student/my-exams', icon: Calendar },
    { name: 'My Grades', path: '/student/my-grades', icon: ClipboardList },
    { name: 'Leaderboard', path: '/student/leaderboard', icon: Trophy },
    { name: 'Profile', path: '/student/profile', icon: User },
  ];

  const links = role === 'teacher' ? teacherLinks : studentLinks;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const sidebarVariants = {
    expanded: { width: 260 },
    collapsed: { width: 80 },
  };

  const navContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-primary text-primary-foreground border-r border-border/10">
      {/* Sidebar Header / Logo */}
      <div className="flex items-center justify-between p-6 border-b border-border/10">
        {isMobile ? (
          <Logo className="h-7" showText={true} />
        ) : (
          <AnimatePresence mode="wait">
            {!collapsed ? (
              <motion.div
                key="logo-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Logo className="h-7" showText={true} />
              </motion.div>
            ) : (
              <motion.div
                key="logo-icon"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mx-auto"
              >
                <Logo className="h-7" showText={false} />
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.path;
          const Icon = link.icon;

          return (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => isMobile && setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                isActive
                  ? 'bg-accent text-white shadow-lg shadow-accent/25'
                  : 'hover:bg-white/5 text-primary-foreground/70 hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 shrink-0 ${isActive ? '' : 'text-primary-foreground/60 group-hover:text-white'}`} />
              
              {(!collapsed || isMobile) && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {link.name}
                </motion.span>
              )}

              {/* Tooltip for collapsed mode */}
              {collapsed && !isMobile && (
                <div className="absolute left-20 scale-0 group-hover:scale-100 bg-slate-900 text-white text-xs px-2.5 py-1.5 rounded-md font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-all duration-150 z-50 pointer-events-none">
                  {link.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-border/10">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors duration-200 cursor-pointer group relative`}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {(!collapsed || isMobile) && <span>Log Out</span>}

          {/* Tooltip for collapsed mode */}
          {collapsed && !isMobile && (
            <div className="absolute left-20 scale-0 group-hover:scale-100 bg-red-950 text-red-200 text-xs px-2.5 py-1.5 rounded-md font-semibold tracking-wide whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 transition-all duration-150 z-50 pointer-events-none">
              Log Out
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer (Overlay) */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            {/* Content Drawer */}
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 bottom-0 left-0 w-[260px] z-50 shadow-2xl"
            >
              {navContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.aside
        animate={collapsed ? 'collapsed' : 'expanded'}
        variants={sidebarVariants}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden lg:block h-screen sticky top-0 shrink-0 z-30 relative"
      >
        {navContent(false)}

        {/* Collapse Toggle Trigger */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3.5 top-8 p-1 rounded-full bg-accent border border-accent text-white shadow-md hover:bg-accent-hover transition cursor-pointer"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </motion.aside>
    </>
  );
};
export default Sidebar;
