'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useLms } from '../../context/LmsContext';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import {
  Users,
  BookOpen,
  Calendar,
  GraduationCap,
  Award,
  ArrowRight,
  TrendingUp,
  Plus,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function TeacherDashboard() {
  const { students, subjects, exams, grades, activities, addExam, enterGrade } = useLms();
  const [isMounted, setIsMounted] = useState(false);

  // Quick action modals state
  const [showExamModal, setShowExamModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);

  // Form states
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examMaxScore, setExamMaxScore] = useState('100');
  const [examSubjectId, setExamSubjectId] = useState('');

  const [gradeStudentId, setGradeStudentId] = useState('');
  const [gradeExamId, setGradeExamId] = useState('');
  const [gradeScore, setGradeScore] = useState('');

  const [actionSuccess, setActionSuccess] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 1. Calculations
  const totalStudents = students.length;
  const activeSubjects = subjects.filter((s) => s.status === 'active').length;
  const upcomingExamsCount = exams.filter((e) => e.status === 'upcoming').length;
  
  const classAvg = useMemo(() => {
    if (grades.length === 0) return 0;
    const totalPercentage = grades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0);
    return Math.round(totalPercentage / grades.length);
  }, [grades]);

  // Subject performance details for Recharts BarChart
  const subjectPerformance = useMemo(() => {
    return subjects.map(sub => {
      const subGrades = grades.filter(g => g.subjectId === sub.id);
      if (subGrades.length === 0) return { name: sub.code, average: 0 };
      const avg = subGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) / subGrades.length;
      return { name: sub.code, average: Math.round(avg) };
    }).filter(s => s.average > 0);
  }, [subjects, grades]);

  // Top 5 Students based on total points
  const topStudents = useMemo(() => {
    return [...students]
      .sort((a, b) => b.totalPoints - a.totalPoints)
      .slice(0, 5);
  }, [students]);

  const maxPoints = topStudents[0]?.totalPoints || 100;

  // Handle Exam Scheduling
  const handleScheduleExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    if (!examTitle || !examDate || !examSubjectId) {
      setActionError('All fields are required.');
      return;
    }

    try {
      await addExam({
        title: examTitle,
        maxScore: parseInt(examMaxScore) || 100,
        date: examDate,
        subjectId: examSubjectId
      });
      setActionSuccess('Exam scheduled successfully!');
      setExamTitle('');
      setExamDate('');
      setExamSubjectId('');
      setTimeout(() => {
        setShowExamModal(false);
        setActionSuccess('');
      }, 1000);
    } catch (err) {
      setActionError('Failed to schedule exam.');
    }
  };

  // Handle Grade Entry
  const handlePostGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');

    if (!gradeStudentId || !gradeExamId || gradeScore === '') {
      setActionError('All fields are required.');
      return;
    }

    try {
      await enterGrade(gradeStudentId, gradeExamId, parseFloat(gradeScore));
      setActionSuccess('Student grade recorded successfully!');
      setGradeStudentId('');
      setGradeExamId('');
      setGradeScore('');
      setTimeout(() => {
        setShowGradeModal(false);
        setActionSuccess('');
      }, 1000);
    } catch (err) {
      setActionError('Failed to record grade.');
    }
  };

  const stats = [
    {
      label: 'Total Students',
      value: totalStudents,
      icon: Users,
      color: 'text-blue-500 bg-blue-500/10',
      description: 'Enrolled pupils',
    },
    {
      label: 'Active Subjects',
      value: activeSubjects,
      icon: BookOpen,
      color: 'text-emerald-500 bg-emerald-500/10',
      description: 'Curriculums running',
    },
    {
      label: 'Upcoming Exams',
      value: upcomingExamsCount,
      icon: Calendar,
      color: 'text-amber-500 bg-amber-500/10',
      description: 'Scheduled this month',
    },
    {
      label: 'Avg. Class Score',
      value: `${classAvg}%`,
      icon: GraduationCap,
      color: 'text-indigo-500 bg-indigo-500/10',
      description: 'Overall class performance',
    },
  ];

  const barColors = ['var(--accent)', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
            Overview Dashboard
          </h1>
          <p className="text-muted text-sm md:text-base font-medium">
            Monitor your students progress, subjects, grade logs, and upcoming exams.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex gap-2 w-full sm:w-auto">
          <Button onClick={() => setShowExamModal(true)} className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 text-xs font-bold py-2 bg-gradient-to-r from-accent to-indigo-500 hover:from-accent/90 hover:to-indigo-500/90 shadow-md">
            <Plus className="h-4 w-4" /> Schedule Exam
          </Button>
          <Button onClick={() => setShowGradeModal(true)} className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 text-xs font-bold py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-500/90 hover:to-teal-400/90 shadow-md">
            <GraduationCap className="h-4 w-4" /> Record Grade
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card hoverEffect={true} className="glass border-border/85 rounded-2xl shadow-sm">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-xs text-muted font-semibold uppercase tracking-wider">
                      {stat.label}
                    </span>
                    <h3 className="text-2xl font-bold text-foreground">
                      {stat.value}
                    </h3>
                    <p className="text-[10px] text-muted font-medium">
                      {stat.description}
                    </p>
                  </div>
                  <div className={`p-3 rounded-2xl ${stat.color} shrink-0`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Analytics Chart & Activity Feed row */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        
        {/* Recharts Performance Visualizer */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2"
        >
          <Card className="glass border border-border/80 shadow-lg rounded-3xl h-full">
            <CardHeader>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-foreground">Curriculum Performance Comparisons</h3>
                <p className="text-xs text-muted font-medium">Average class score comparison by subject codes</p>
              </div>
            </CardHeader>
            <CardContent className="p-6 h-64">
              {isMounted && subjectPerformance.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectPerformance}>
                    <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted)" fontSize={11} domain={[0, 100]} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ 
                        backgroundColor: 'var(--card)', 
                        borderColor: 'var(--border)', 
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: 'var(--foreground)'
                      }} 
                    />
                    <Bar dataKey="average" radius={[8, 8, 0, 0]} maxBarSize={45}>
                      {subjectPerformance.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center border-2 border-dashed border-border/40 rounded-2xl text-xs text-muted">
                  No subject grading data recorded yet to render comparisons.
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="glass border border-border/80 shadow-lg rounded-3xl h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-accent" />
                  Recent Activity
                </h3>
                <p className="text-xs text-muted font-medium">
                  Latest action updates in the academy
                </p>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="relative border-l border-border pl-4 space-y-5">
                {activities.slice(0, 4).map((act) => (
                  <div key={act.id} className="relative group">
                    <span className="absolute -left-[21px] top-0.5 flex h-2.5 w-2.5 rounded-full bg-accent border-2 border-background ring-4 ring-background group-hover:scale-125 transition-transform" />
                    <div className="flex flex-col gap-0.5 leading-tight">
                      <p className="text-xs font-semibold text-foreground">
                        {act.text}
                      </p>
                      <span className="text-[10px] text-muted font-medium">
                        {act.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && (
                  <div className="text-center py-8 text-xs text-muted">
                    No recent events logged.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Grid: Top performers */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="glass border border-border/80 shadow-lg rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-500" />
                Top Class Performers
              </h3>
              <p className="text-xs text-muted font-medium">
                Highest ranking students ranked by cumulative exam points
              </p>
            </div>
            <Link
              href="/teacher/leaderboard"
              className="text-xs font-bold text-accent hover:underline flex items-center gap-1.5 transition"
            >
              Full Leaderboard
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-5">
              {topStudents.map((student, index) => {
                const rankMedals = ['🥇', '🥈', '🥉'];
                const scorePercentage = maxPoints > 0 ? (student.totalPoints / maxPoints) * 100 : 0;

                return (
                  <div key={student.id} className="flex items-center gap-4">
                    <span className="text-xl shrink-0 w-6 text-center select-none">
                      {index < 3 ? rankMedals[index] : `${index + 1}`}
                    </span>

                    <div className="flex items-center gap-2.5 w-40 shrink-0">
                      {student.avatar ? (
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="h-8 w-8 rounded-full object-cover border border-border"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-accent/15 text-accent flex items-center justify-center font-bold text-xs">
                          {student.name.charAt(0)}
                        </div>
                      )}
                      <div className="flex flex-col truncate leading-tight">
                        <span className="font-bold text-sm text-foreground truncate">
                          {student.name}
                        </span>
                        <span className="text-[10px] text-muted font-semibold tracking-wider">
                          {student.studentId}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 flex items-center gap-4 min-w-0">
                      <div className="flex-1 h-2.5 bg-muted/20 border border-border/40 rounded-full overflow-hidden hidden sm:block">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${scorePercentage}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-full rounded-full bg-gradient-to-r from-accent/80 to-accent"
                        />
                      </div>
                      <span className="text-sm font-bold text-foreground text-right shrink-0 w-16">
                        {student.totalPoints} pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Modals for Quick Actions */}
      <Modal isOpen={showExamModal} onClose={() => setShowExamModal(false)} title="Schedule New Exam">
        <form onSubmit={handleScheduleExam} className="space-y-4">
          <Input 
            label="Exam Title" 
            type="text" 
            placeholder="Midterm, Quiz, Final..." 
            value={examTitle} 
            onChange={e => setExamTitle(e.target.value)} 
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Exam Date" 
              type="date" 
              value={examDate} 
              onChange={e => setExamDate(e.target.value)} 
            />
            <Input 
              label="Maximum Score" 
              type="number" 
              value={examMaxScore} 
              onChange={e => setExamMaxScore(e.target.value)} 
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">Subject Course</label>
            <select
              value={examSubjectId}
              onChange={e => setExamSubjectId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none"
            >
              <option value="">Select course...</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>

          {actionSuccess && (
            <div className="flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl select-none">
              <CheckCircle className="h-4 w-4" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {actionError && (
            <div className="flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl select-none">
              <AlertCircle className="h-4 w-4" />
              <span>{actionError}</span>
            </div>
          )}

          <Button type="submit" className="w-full py-2.5 mt-2">Schedule Exam</Button>
        </form>
      </Modal>

      <Modal isOpen={showGradeModal} onClose={() => setShowGradeModal(false)} title="Record Student Grade">
        <form onSubmit={handlePostGrade} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">Select Student</label>
            <select
              value={gradeStudentId}
              onChange={e => setGradeStudentId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none"
            >
              <option value="">Choose student...</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">Select Exam</label>
            <select
              value={gradeExamId}
              onChange={e => setGradeExamId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none"
            >
              <option value="">Choose exam...</option>
              {exams.map(e => (
                <option key={e.id} value={e.id}>{e.title} ({e.subjectName})</option>
              ))}
            </select>
          </div>

          <Input 
            label="Acquired Score" 
            type="number" 
            placeholder="Score earned..." 
            value={gradeScore} 
            onChange={e => setGradeScore(e.target.value)} 
          />

          {actionSuccess && (
            <div className="flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl select-none">
              <CheckCircle className="h-4 w-4" />
              <span>{actionSuccess}</span>
            </div>
          )}

          {actionError && (
            <div className="flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl select-none">
              <AlertCircle className="h-4 w-4" />
              <span>{actionError}</span>
            </div>
          )}

          <Button type="submit" className="w-full py-2.5 mt-2">Post Student Grade</Button>
        </form>
      </Modal>

    </div>
  );
}
