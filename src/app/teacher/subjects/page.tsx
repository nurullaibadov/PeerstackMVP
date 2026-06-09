'use client';

import React, { useState } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardContent, CardHeader, CardFooter } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { Subject } from '../../../types';
import { BookOpen, Plus, Edit, Trash2, Users, Layers, Notebook, Power } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TeacherSubjects() {
  const {
    students,
    subjects,
    addSubject,
    updateSubject,
    deleteSubject,
    assignStudentsToSubject
  } = useLms();

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  // Selected entities
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formLessonCount, setFormLessonCount] = useState(20);
  const [formStatus, setFormStatus] = useState<'active' | 'inactive'>('active');
  const [formStudents, setFormStudents] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Open modals helper
  const openAddModal = () => {
    setFormName('');
    setFormCode('');
    setFormLessonCount(20);
    setFormStatus('active');
    setErrors({});
    setIsAddOpen(true);
  };

  const openEditModal = (subject: Subject) => {
    setSelectedSubject(subject);
    setFormName(subject.name);
    setFormCode(subject.code);
    setFormLessonCount(subject.lessonCount);
    setFormStatus(subject.status);
    setErrors({});
    setIsEditOpen(true);
  };

  const openDeleteModal = (subject: Subject) => {
    setSelectedSubject(subject);
    setIsDeleteOpen(true);
  };

  const openAssignModal = (subject: Subject) => {
    setSelectedSubject(subject);
    // Find all students currently enrolled in this subject
    const enrolledIds = students
      .filter((s) => s.enrolledSubjects.includes(subject.id))
      .map((s) => s.id);
    setFormStudents(enrolledIds);
    setIsAssignOpen(true);
  };

  // 2. Form validation
  const validateForm = () => {
    const tempErrors: Record<string, string> = {};
    if (!formName.trim()) tempErrors.name = 'Subject Name is required.';
    if (!formCode.trim()) tempErrors.code = 'Course Code is required.';
    if (formLessonCount <= 0) tempErrors.lessonCount = 'Lesson count must be greater than 0.';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // 3. Submit handlers
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addSubject({
      name: formName,
      code: formCode,
      teacherName: 'Jane Doe', // mock logged in teacher
      lessonCount: formLessonCount,
      status: formStatus,
    });
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedSubject) return;

    updateSubject({
      ...selectedSubject,
      name: formName,
      code: formCode,
      lessonCount: formLessonCount,
      status: formStatus,
    });
    setIsEditOpen(false);
  };

  const handleDeleteSubmit = () => {
    if (!selectedSubject) return;
    deleteSubject(selectedSubject.id);
    setIsDeleteOpen(false);
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) return;

    assignStudentsToSubject(selectedSubject.id, formStudents);
    setIsAssignOpen(false);
  };

  const toggleStudentSelection = (studentId: string) => {
    if (formStudents.includes(studentId)) {
      setFormStudents(formStudents.filter((id) => id !== studentId));
    } else {
      setFormStudents([...formStudents, studentId]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Academic Subjects
          </h1>
          <p className="text-muted text-sm font-medium">
            Define course modules, configure curriculum hours, and enroll classrooms.
          </p>
        </div>
        <Button onClick={openAddModal} className="flex items-center gap-2 self-start sm:self-center">
          <Plus className="h-4 w-4" />
          Create Subject
        </Button>
      </div>

      {/* Grid List of Subject Cards */}
      <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((sub, idx) => {
          // Count students enrolled
          const enrolledCount = students.filter((s) => s.enrolledSubjects.includes(sub.id)).length;

          return (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="h-full flex flex-col justify-between" hoverEffect={true}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-accent font-mono uppercase tracking-wider bg-accent/10 dark:bg-accent/20 px-2.5 py-1 rounded-md border border-accent/20">
                      {sub.code}
                    </span>
                    <Badge variant={sub.status === 'active' ? 'success' : 'neutral'}>
                      {sub.status}
                    </Badge>
                  </div>
                  <h3 className="font-display text-lg font-bold text-foreground mt-3 tracking-tight">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-muted font-medium mt-1">Instructor: {sub.teacherName}</p>
                </CardHeader>
                <CardContent className="py-2 space-y-3.5">
                  <div className="flex items-center justify-between text-sm text-foreground/80 font-medium">
                    <span className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted" /> Enrolled Students
                    </span>
                    <strong className="text-foreground font-bold">{enrolledCount} students</strong>
                  </div>
                  <div className="flex items-center justify-between text-sm text-foreground/80 font-medium border-t border-border/30 pt-3">
                    <span className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-muted" /> Lesson Hours
                    </span>
                    <strong className="text-foreground font-bold">{sub.lessonCount} lectures</strong>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between gap-2.5 mt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openAssignModal(sub)}
                    className="flex-1 text-xs gap-1.5 py-2"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Enroll Roster
                  </Button>
                  <div className="flex gap-1.5 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditModal(sub)}
                      title="Edit Subject"
                      className="p-2"
                    >
                      <Edit className="h-4 w-4 text-muted hover:text-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDeleteModal(sub)}
                      title="Delete Subject"
                      className="p-2"
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Modal - Add Subject */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Subject">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <Input
            label="Subject Name"
            placeholder="Introduction to Calculus"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            icon={<BookOpen className="h-4 w-4" />}
            error={errors.name}
          />
          <Input
            label="Course Code"
            placeholder="MATH101"
            value={formCode}
            onChange={(e) => setFormCode(e.target.value)}
            icon={<Notebook className="h-4 w-4" />}
            error={errors.code}
          />
          <Input
            label="Lesson Count"
            type="number"
            placeholder="24"
            value={formLessonCount}
            onChange={(e) => setFormLessonCount(parseInt(e.target.value) || 0)}
            icon={<Layers className="h-4 w-4" />}
            error={errors.lessonCount}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">
              Subject Status
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormStatus('active')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-xl font-semibold text-sm cursor-pointer transition ${
                  formStatus === 'active'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                    : 'border-border bg-card text-muted hover:text-foreground'
                }`}
              >
                <Power className="h-4 w-4" /> Active
              </button>
              <button
                type="button"
                onClick={() => setFormStatus('inactive')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-xl font-semibold text-sm cursor-pointer transition ${
                  formStatus === 'inactive'
                    ? 'border-red-500 bg-red-500/10 text-red-500'
                    : 'border-border bg-card text-muted hover:text-foreground'
                }`}
              >
                <Power className="h-4 w-4" /> Inactive
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Subject</Button>
          </div>
        </form>
      </Modal>

      {/* Modal - Edit Subject */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Subject Details">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Subject Name"
            placeholder="Introduction to Calculus"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            icon={<BookOpen className="h-4 w-4" />}
            error={errors.name}
          />
          <Input
            label="Course Code"
            placeholder="MATH101"
            value={formCode}
            onChange={(e) => setFormCode(e.target.value)}
            icon={<Notebook className="h-4 w-4" />}
            error={errors.code}
          />
          <Input
            label="Lesson Count"
            type="number"
            placeholder="24"
            value={formLessonCount}
            onChange={(e) => setFormLessonCount(parseInt(e.target.value) || 0)}
            icon={<Layers className="h-4 w-4" />}
            error={errors.lessonCount}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">
              Subject Status
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormStatus('active')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-xl font-semibold text-sm cursor-pointer transition ${
                  formStatus === 'active'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                    : 'border-border bg-card text-muted hover:text-foreground'
                }`}
              >
                <Power className="h-4 w-4" /> Active
              </button>
              <button
                type="button"
                onClick={() => setFormStatus('inactive')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 border rounded-xl font-semibold text-sm cursor-pointer transition ${
                  formStatus === 'inactive'
                    ? 'border-red-500 bg-red-500/10 text-red-500'
                    : 'border-border bg-card text-muted hover:text-foreground'
                }`}
              >
                <Power className="h-4 w-4" /> Inactive
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Modal - Delete Subject */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Delete Subject">
        <div className="space-y-4">
          <p className="text-sm text-foreground/90">
            Are you sure you want to delete <strong className="text-foreground">{selectedSubject?.name}</strong> ({selectedSubject?.code})? This will:
          </p>
          <ul className="text-xs text-muted list-disc pl-5 space-y-1">
            <li>Unenroll all students from this subject</li>
            <li>Delete all scheduled exams associated with this subject</li>
            <li>Delete all score grade entries associated with this subject</li>
          </ul>
          <p className="text-sm font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl">
            Warning: This action is destructive and cannot be reversed!
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button type="button" variant="danger" onClick={handleDeleteSubmit}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal - Assign Students */}
      <Modal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title={`Enroll Student Roster: ${selectedSubject?.name}`}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <p className="text-xs text-muted font-medium mb-2">
            Select the students you want to enroll in this subject course. Deselecting students will unenroll them.
          </p>

          <div className="border border-border bg-muted/5 rounded-2xl p-4 max-h-[300px] overflow-y-auto space-y-2.5">
            {students.map((student) => {
              const isChecked = formStudents.includes(student.id);
              return (
                <div
                  key={student.id}
                  onClick={() => toggleStudentSelection(student.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition cursor-pointer select-none ${
                    isChecked
                      ? 'border-accent bg-accent/5 dark:bg-accent/10'
                      : 'border-border bg-card hover:bg-muted/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                      alt={student.name}
                      className="h-8.5 w-8.5 rounded-full object-cover border border-border"
                    />
                    <div className="flex flex-col leading-tight">
                      <span className="font-bold text-sm text-foreground">{student.name}</span>
                      <span className="text-[10px] text-muted font-semibold">{student.studentId}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                    isChecked
                      ? 'border-accent text-accent bg-accent/10'
                      : 'border-border text-muted bg-card'
                  }`}>
                    {isChecked ? 'Enrolled' : 'Not Enrolled'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Enrollment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
