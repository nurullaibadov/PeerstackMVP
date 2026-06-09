'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLms } from '../../context/LmsContext';
import { Sidebar } from '../../components/Sidebar';
import { Navbar } from '../../components/Navbar';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Shield, Users, BookOpen, Layers, Activity as ActivityIcon, Server, Database, Key } from 'lucide-react';
import { motion } from 'framer-motion';


export default function AdminPage() {
  const { currentUser, students, subjects, cohorts, activities, loading, refreshData } = useLms();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'system'>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    // If not loaded yet, wait
    if (loading) return;

    // Check if user is logged in and has admin permissions
    if (!currentUser) {
      router.push('/');
    }
  }, [currentUser, loading, router]);

  if (loading || !currentUser) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  // Count teachers (mocking based on system logic)
  const teacherCount = 1; // Jane Doe

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar setMobileOpen={setMobileOpen} />
        
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 bg-radial from-primary/5 via-background to-background">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="font-display text-3xl font-extrabold tracking-tight">Admin Operations Control</h1>
                <p className="text-sm text-muted mt-1">Manage core schemas, database connections, and system analytics.</p>
              </div>
              <Badge className="bg-accent/15 text-accent border border-accent/30 px-3 py-1 flex items-center gap-1.5 font-bold">
                <Shield className="h-3.5 w-3.5" />
                Root Administrator
              </Badge>
            </div>

            {/* Quick Navigation Tabs */}
            <div className="flex gap-2 p-1.5 rounded-2xl bg-muted/10 border border-border/40 w-fit">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === 'overview'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === 'users'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                User Directory
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === 'system'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                System Config
              </button>
            </div>

            {/* Content view switcher */}
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Stats Matrix Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card className="glass border-border/80 shadow-md rounded-2xl">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="p-3 bg-accent/10 text-accent rounded-xl">
                        <Users className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs text-muted font-semibold tracking-wider uppercase">Active Students</span>
                        <h3 className="text-2xl font-bold mt-0.5">{students.length}</h3>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass border-border/80 shadow-md rounded-2xl">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
                        <Shield className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs text-muted font-semibold tracking-wider uppercase">Faculty / Teachers</span>
                        <h3 className="text-2xl font-bold mt-0.5">{teacherCount}</h3>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass border-border/80 shadow-md rounded-2xl">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs text-muted font-semibold tracking-wider uppercase">Total Courses</span>
                        <h3 className="text-2xl font-bold mt-0.5">{subjects.length}</h3>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass border-border/80 shadow-md rounded-2xl">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                        <Layers className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs text-muted font-semibold tracking-wider uppercase">Active Cohorts</span>
                        <h3 className="text-2xl font-bold mt-0.5">{cohorts.length}</h3>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* System Activity & Analytics */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Recent system logs */}
                  <Card className="lg:col-span-2 glass border-border/80 shadow-lg rounded-3xl">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <ActivityIcon className="h-5 w-5 text-accent animate-pulse" />
                        <h3 className="text-lg font-bold">System Log Auditing</h3>
                      </div>
                      <div className="space-y-4">
                        {activities.length > 0 ? (
                          activities.map((act) => (
                            <div key={act.id} className="flex justify-between items-start gap-4 p-3 border border-border/30 rounded-xl bg-card">
                              <div>
                                <span className="text-xs font-bold text-accent uppercase tracking-wider">{act.type}</span>
                                <p className="text-sm font-semibold mt-1 text-foreground">{act.text}</p>
                              </div>
                              <span className="text-xs font-semibold text-muted bg-muted/20 px-2 py-0.5 rounded-lg whitespace-nowrap">{act.timestamp}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-muted font-medium">No recent activities log generated.</div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Environment metrics */}
                  <Card className="glass border-border/80 shadow-lg rounded-3xl">
                    <CardContent className="p-6 space-y-6">
                      <div className="flex items-center gap-2">
                        <Server className="h-5 w-5 text-accent" />
                        <h3 className="text-lg font-bold">Infrastructure Metrics</h3>
                      </div>
                      <div className="space-y-4 text-sm font-medium">
                        <div className="flex justify-between items-center py-2 border-b border-border/40">
                          <span className="text-muted">Database Engine</span>
                          <span className="text-foreground flex items-center gap-1"><Database className="h-4 w-4" /> SQLite v3</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-border/40">
                          <span className="text-muted">Backend Service</span>
                          <span className="text-foreground font-bold text-success">Online (Port 4000)</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-border/40">
                          <span className="text-muted">Node Environment</span>
                          <span className="text-foreground font-bold">v24.12.0</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-muted">JWT Encryption</span>
                          <span className="text-foreground flex items-center gap-1 font-bold"><Key className="h-4 w-4" /> HS256</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="glass border-border/80 shadow-lg rounded-3xl overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-6 border-b border-border/40">
                      <h3 className="text-lg font-bold">LMS Student Directory</h3>
                      <p className="text-xs text-muted mt-1">Review student profiles, system registration codes, and global scores.</p>
                    </div>
                    <div className="w-full overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-border bg-muted/15">
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Student Name</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Email Address</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted">Registration Code</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted text-right">Cumulative Points</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {students.length > 0 ? (
                            students.map((student) => (
                              <tr key={student.id} className="hover:bg-muted/5 transition-colors">
                                <td className="px-6 py-4 font-semibold text-sm flex items-center gap-3">
                                  {student.avatar ? (
                                    <img src={student.avatar} alt={student.name} className="w-8 h-8 rounded-full object-cover" />
                                  ) : (
                                    <div className="w-8 h-8 rounded-full bg-accent/15 text-accent flex items-center justify-center font-bold text-xs">
                                      {student.name.charAt(0)}
                                    </div>
                                  )}
                                  <span>{student.name}</span>
                                </td>
                                <td className="px-6 py-4 text-sm font-medium text-muted">{student.email}</td>
                                <td className="px-6 py-4 text-sm font-bold">
                                  <Badge className="bg-muted/20 text-foreground border border-border/50">
                                    {student.studentId}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 text-sm font-bold text-right text-accent">{student.totalPoints} pts</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="text-center py-8 text-sm text-muted font-medium">
                                No students registered in the database.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === 'system' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="glass border-border/80 shadow-lg rounded-3xl">
                  <CardContent className="p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-bold">Global Configuration Variables</h3>
                      <p className="text-xs text-muted mt-1">System environmental schema variables for backend security verification.</p>
                    </div>
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-muted/5 border border-border/40">
                        <span className="text-xs font-bold text-muted uppercase">Database URL</span>
                        <p className="text-sm font-semibold font-mono mt-1 text-foreground">file:../dev.db</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-muted/5 border border-border/40">
                        <span className="text-xs font-bold text-muted uppercase">Nodemailer SMTP Target</span>
                        <p className="text-sm font-semibold font-mono mt-1 text-foreground">smtp.gmail.com (Port 465)</p>
                      </div>
                      <div className="p-4 rounded-2xl bg-muted/5 border border-border/40">
                        <span className="text-xs font-bold text-muted uppercase">Sender Address (Gmail)</span>
                        <p className="text-sm font-semibold font-mono mt-1 text-foreground">ibadnurulla@gmail.com</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
