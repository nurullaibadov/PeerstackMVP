'use client';

import React, { useState } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Table, Column } from '../../../components/ui/Table';
import { Card, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Exam } from '../../../types';
import { Calendar, HelpCircle } from 'lucide-react';

export default function StudentExams() {
  const { currentUser, students, exams } = useLms();

  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'completed'>('all');

  if (!currentUser) return null;

  const student = React.useMemo(() => {
    return students.find((s) => s.id === currentUser.id);
  }, [students, currentUser]);

  const enrolledSubjectIds = student?.enrolledSubjects || [];

  // Filter exams that belong to the subjects the student is enrolled in
  const studentExams = React.useMemo(() => {
    const matching = exams.filter((e) => enrolledSubjectIds.includes(e.subjectId));
    if (activeTab === 'all') return matching;
    return matching.filter((e) => e.status === activeTab);
  }, [exams, enrolledSubjectIds, activeTab]);

  const columns: Column<Exam>[] = [
    {
      header: 'Exam Details',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-accent/10 text-accent border border-accent/15 hidden sm:block shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-foreground">{row.title}</span>
            <span className="text-xs text-muted font-medium">{row.subjectName}</span>
          </div>
        </div>
      ),
      sortable: true,
      sortKey: 'title',
    },
    {
      header: 'Scheduled Date',
      accessor: (row) => (
        <span className="text-sm font-semibold text-foreground">
          {new Date(row.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
      ),
      sortable: true,
      sortKey: 'date',
    },
    {
      header: 'Max Score',
      accessor: (row) => (
        <span className="text-sm font-bold text-foreground">
          {row.maxScore} points
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => {
        const variants = {
          upcoming: 'info' as const,
          completed: 'success' as const,
          missed: 'error' as const,
        };
        return <Badge variant={variants[row.status]}>{row.status}</Badge>;
      },
      sortable: true,
      sortKey: 'status',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          My Exam Schedules
        </h1>
        <p className="text-muted text-sm font-medium">
          Check dates for upcoming exams, verify status milestones, and inspect syllabus requirements.
        </p>
      </div>

      {enrolledSubjectIds.length === 0 ? (
        <Card className="p-8 text-center bg-muted/5 border border-border/80 rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <Calendar className="h-12 w-12 text-muted/60" />
            <h3 className="font-display text-lg font-bold text-foreground">No Exam Rosters</h3>
            <p className="text-sm text-muted max-w-sm">
              Enroll in subjects to see their associated exam timetables.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Tabs Menu */}
          <div className="flex border-b border-border space-x-4">
            {(['all', 'upcoming', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-3 px-1 text-sm font-bold capitalize border-b-2 transition cursor-pointer select-none ${
                  activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-muted hover:text-foreground'
                }`}
              >
                {tab} Exams
              </button>
            ))}
          </div>

          {/* Table List */}
          <Table
            columns={columns}
            data={studentExams}
            itemsPerPage={7}
            emptyMessage="No exams scheduled under this filter category."
          />
        </div>
      )}
    </div>
  );
}
