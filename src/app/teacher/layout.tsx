'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLms } from '../../context/LmsContext';
import { Sidebar } from '../../components/Sidebar';
import { Navbar } from '../../components/Navbar';

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = useLms();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for the context to load from localStorage
    const timeout = setTimeout(() => {
      if (!currentUser) {
        router.push('/');
      } else if (currentUser.role !== 'teacher') {
        router.push('/student');
      } else {
        setLoading(false);
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [currentUser, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
          <p className="text-sm font-semibold text-muted">Securing dashboard access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Collapsible/Drawer Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Navbar setMobileOpen={setMobileOpen} />
        
        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-(screen-2xl) w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
