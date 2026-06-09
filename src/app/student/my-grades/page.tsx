'use client';

import React, { useState, useEffect } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { Table, Column } from '../../../components/ui/Table';
import { Badge } from '../../../components/ui/Badge';
import { Grade } from '../../../types';
import { Award, ClipboardList, HelpCircle, CheckCircle, XCircle } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function StudentGrades() {
  const { currentUser, grades } = useLms();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!currentUser) return null;

  // Retrieve current student's grades
  const studentGrades = React.useMemo(() => {
    return [...grades]
      .filter((g) => g.studentId === currentUser.id)
      .sort((a, b) => a.gradeDate.localeCompare(b.gradeDate)); // Sort by date for chronological chart
  }, [grades, currentUser.id]);

  // Statistics calculations
  const totalExams = studentGrades.length;
  const passedExams = studentGrades.filter((g) => g.status === 'Pass').length;
  const failedExams = studentGrades.filter((g) => g.status === 'Fail').length;

  const avgPercentage = React.useMemo(() => {
    if (studentGrades.length === 0) return 0;
    const totalPercentage = studentGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0);
    return Math.round(totalPercentage / studentGrades.length);
  }, [studentGrades]);

  // Chart data prepper
  const chartData = React.useMemo(() => {
    return studentGrades.map((g) => ({
      name: g.examTitle,
      percentage: Math.round((g.score / g.maxScore) * 100),
      score: `${g.score}/${g.maxScore}`,
    }));
  }, [studentGrades]);

  const columns: Column<Grade>[] = [
    {
      header: 'Exam Title',
      accessor: (row) => (
        <div className="flex flex-col leading-tight">
          <span className="font-bold text-foreground">{row.examTitle}</span>
          <span className="text-xs text-muted font-medium mt-0.5">{row.subjectName}</span>
        </div>
      ),
      sortable: true,
      sortKey: 'examTitle',
    },
    {
      header: 'Grade Date',
      accessor: (row) => (
        <span className="text-sm font-semibold text-foreground">
          {new Date(row.gradeDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
      ),
      sortable: true,
      sortKey: 'gradeDate',
    },
    {
      header: 'Raw Score',
      accessor: (row) => (
        <span className="text-sm font-bold text-foreground">
          {row.score} / {row.maxScore}
        </span>
      ),
    },
    {
      header: 'Percentage',
      accessor: (row) => (
        <span className="text-sm font-extrabold text-foreground">
          {Math.round((row.score / row.maxScore) * 100)}%
        </span>
      ),
    },
    {
      header: 'Evaluation',
      accessor: (row) => (
        <Badge variant={row.status === 'Pass' ? 'success' : 'error'}>
          {row.status}
        </Badge>
      ),
      sortable: true,
      sortKey: 'status',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          My Academic Performance
        </h1>
        <p className="text-muted text-sm font-medium">
          Check test grades, calculate overall semester GPA standings, and inspect performance charts.
        </p>
      </div>

      {studentGrades.length === 0 ? (
        <Card className="p-8 text-center bg-muted/5 border border-border/80 rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <ClipboardList className="h-12 w-12 text-muted/60" />
            <h3 className="font-display text-lg font-bold text-foreground">No Grades Recorded</h3>
            <p className="text-sm text-muted max-w-sm">
              Your assignments and exam papers have not been graded yet. Contact Jane Doe for status inquiries.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Stats Summaries Cards */}
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-4">
            <Card hoverEffect={true} className="text-center p-4">
              <CardContent className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                  Academic GPA
                </span>
                <p className="text-3xl font-black text-accent mt-1">{avgPercentage}%</p>
              </CardContent>
            </Card>

            <Card hoverEffect={true} className="text-center p-4">
              <CardContent className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                  Total Tests
                </span>
                <p className="text-3xl font-black text-foreground mt-1">{totalExams}</p>
              </CardContent>
            </Card>

            <Card hoverEffect={true} className="text-center p-4 border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-500/10">
              <CardContent className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Passed
                </span>
                <p className="text-3xl font-black text-emerald-500 mt-1">{passedExams}</p>
              </CardContent>
            </Card>

            <Card hoverEffect={true} className="text-center p-4 border-red-500/20 bg-red-500/5 dark:bg-red-500/10">
              <CardContent className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-semibold text-red-500 uppercase tracking-wider flex items-center gap-1">
                  <XCircle className="h-3 w-3" /> Failed
                </span>
                <p className="text-3xl font-black text-red-500 mt-1">{failedExams}</p>
              </CardContent>
            </Card>
          </div>

          {/* Performance Chart Trend */}
          <Card>
            <CardHeader>
              <h3 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-accent" />
                Score Progression Trend
              </h3>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-72 w-full">
                {isMounted && chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <CartGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis
                        dataKey="name"
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        domain={[0, 100]}
                        dx={-10}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--card)',
                          borderColor: 'var(--border)',
                          borderRadius: '12px',
                          color: 'var(--foreground)',
                          fontSize: '12px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="percentage"
                        stroke="var(--accent)"
                        strokeWidth={3}
                        activeDot={{ r: 6 }}
                        dot={{ stroke: 'var(--accent)', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs text-muted">
                    Loading performance line chart...
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Performance Table */}
          <Table
            columns={columns}
            data={studentGrades}
            itemsPerPage={5}
            emptyMessage="No grade papers logged."
          />
        </div>
      )}
    </div>
  );
}

// Custom Grid Component to avoid styling conflicts
function CartGrid(props: any) {
  return <CartesianGrid {...props} />;
}
