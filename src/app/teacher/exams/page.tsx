'use client';

import React, { useState } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Table, Column } from '../../../components/ui/Table';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { Card, CardContent } from '../../../components/ui/Card';
import { Exam } from '../../../types';
import { Calendar, Plus, Trash2, BookOpen, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TeacherExams() {
  const { exams, subjects, addExam, deleteExam } = useLms();

  const [activeTab, setActiveTab] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form states
  const [formSubjectId, setFormSubjectId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formMaxScore, setFormMaxScore] = useState(100);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Filtered exams list
  const filteredExams = React.useMemo(() => {
    if (activeTab === 'all') return exams;
    return exams.filter((e) => e.status === activeTab);
  }, [exams, activeTab]);

  // 2. Form validation
  const validateForm = () => {
    const tempErrors: Record<string, string> = {};
    if (!formSubjectId) tempErrors.subjectId = 'Please select a subject.';
    if (!formTitle.trim()) tempErrors.title = 'Exam title is required.';
    if (!formDate) tempErrors.date = 'Exam date is required.';
    if (formMaxScore <= 0) tempErrors.maxScore = 'Max score must be greater than 0.';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // 3. Form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const selectedSub = subjects.find((s) => s.id === formSubjectId);
    if (!selectedSub) return;

    // Determine status based on date
    const today = new Date().toISOString().split('T')[0];
    const status: Exam['status'] = formDate >= today ? 'upcoming' : 'completed';

    addExam({
      subjectId: formSubjectId,
      title: formTitle,
      date: formDate,
      maxScore: formMaxScore,
    });

    setIsAddOpen(false);
  };

  // Open modal resetter
  const openAddModal = () => {
    setFormSubjectId(subjects[0]?.id || '');
    setFormTitle('');
    setFormDate('');
    setFormMaxScore(100);
    setErrors({});
    setIsAddOpen(true);
  };

  // Table columns definition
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
    {
      header: 'Actions',
      accessor: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => deleteExam(row.id)}
          title="Delete Exam"
          className="p-2"
        >
          <Trash2 className="h-4 w-4 text-error" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Exam Scheduler
          </h1>
          <p className="text-muted text-sm font-medium">
            Schedule upcoming quiz dates, set score evaluations, and log historic test sheets.
          </p>
        </div>
        <Button
          onClick={openAddModal}
          disabled={subjects.length === 0}
          className="flex items-center gap-2 self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Schedule Exam
        </Button>
      </div>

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
        data={filteredExams}
        itemsPerPage={8}
        emptyMessage="No exams found matching this category."
      />

      {/* Modal - Add Exam */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Schedule New Exam">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">
              Course Subject
            </label>
            <select
              value={formSubjectId}
              onChange={(e) => setFormSubjectId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-card text-foreground font-sans text-sm focus:outline-none focus:border-accent/80 focus:ring-1 focus:ring-accent/80 transition"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.code})
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <span className="text-xs text-error font-medium">{errors.subjectId}</span>
            )}
          </div>

          <Input
            label="Exam Title"
            placeholder="Midterm Quiz, Semester Project..."
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            icon={<BookOpen className="h-4 w-4" />}
            error={errors.title}
          />

          <Input
            label="Exam Date"
            type="date"
            value={formDate}
            onChange={(e) => setFormDate(e.target.value)}
            icon={<Calendar className="h-4 w-4" />}
            error={errors.date}
          />

          <Input
            label="Maximum Allowable Score"
            type="number"
            placeholder="100"
            value={formMaxScore}
            onChange={(e) => setFormMaxScore(parseInt(e.target.value) || 0)}
            icon={<Layers className="h-4 w-4" />}
            error={errors.maxScore}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Exam</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
