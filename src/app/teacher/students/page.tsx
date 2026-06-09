'use client';

import React, { useState } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Table, Column } from '../../../components/ui/Table';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { Badge } from '../../../components/ui/Badge';
import { Card, CardContent } from '../../../components/ui/Card';
import { Student } from '../../../types';
import { Search, Plus, Edit, Trash2, Eye, Mail, User, Fingerprint, Award, CheckSquare, Square, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function TeacherStudents() {
  const { students, subjects, grades, addStudent, updateStudent, deleteStudent } = useLms();

  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Selected entities state
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formStudentId, setFormStudentId] = useState('');
  const [formEnrolled, setFormEnrolled] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 1. Search Filter helper
  const handleSearchFilter = (row: Student, query: string) => {
    const q = query.toLowerCase();
    return (
      row.name.toLowerCase().includes(q) ||
      row.email.toLowerCase().includes(q) ||
      row.studentId.toLowerCase().includes(q)
    );
  };

  // 2. Open Modals helper
  const openAddModal = () => {
    setFormName('');
    setFormEmail('');
    setFormStudentId(`STU${Math.floor(100 + Math.random() * 900)}`);
    setFormEnrolled([]);
    setErrors({});
    setIsAddOpen(true);
  };

  const openEditModal = (student: Student) => {
    setSelectedStudent(student);
    setFormName(student.name);
    setFormEmail(student.email);
    setFormStudentId(student.studentId);
    setFormEnrolled(student.enrolledSubjects);
    setErrors({});
    setIsEditOpen(true);
  };

  const openDeleteModal = (student: Student) => {
    setSelectedStudent(student);
    setIsDeleteOpen(true);
  };

  const openProfileModal = (student: Student) => {
    setSelectedStudent(student);
    setIsProfileOpen(true);
  };

  // 3. Validation helper
  const validateForm = () => {
    const tempErrors: Record<string, string> = {};
    if (!formName.trim()) tempErrors.name = 'Name is required.';
    if (!formEmail.trim()) {
      tempErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formEmail)) {
      tempErrors.email = 'Email format is invalid.';
    }
    if (!formStudentId.trim()) tempErrors.studentId = 'Student ID is required.';

    // Check duplicate studentId
    const isDuplicateId = students.some(
      (s) => s.studentId === formStudentId && (!selectedStudent || s.id !== selectedStudent.id)
    );
    if (isDuplicateId) tempErrors.studentId = 'Student ID already exists.';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  // 4. Submit handlers
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addStudent({
      name: formName,
      email: formEmail,
      studentId: formStudentId,
      enrolledSubjects: formEnrolled,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000)}?auto=format&fit=crop&q=80&w=150`,
    });
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || !selectedStudent) return;

    updateStudent({
      ...selectedStudent,
      name: formName,
      email: formEmail,
      studentId: formStudentId,
      enrolledSubjects: formEnrolled,
    });
    setIsEditOpen(false);
  };

  const handleDeleteSubmit = () => {
    if (!selectedStudent) return;
    deleteStudent(selectedStudent.id);
    setIsDeleteOpen(false);
  };

  const toggleSubjectEnroll = (subId: string) => {
    if (formEnrolled.includes(subId)) {
      setFormEnrolled(formEnrolled.filter((id) => id !== subId));
    } else {
      setFormEnrolled([...formEnrolled, subId]);
    }
  };

  // 5. Columns configuration
  const columns: Column<Student>[] = [
    {
      header: 'Student',
      accessor: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
            alt={row.name}
            className="h-9 w-9 rounded-full object-cover border border-border shrink-0"
          />
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-foreground">{row.name}</span>
            <span className="text-xs text-muted font-medium">{row.email}</span>
          </div>
        </div>
      ),
      sortable: true,
      sortKey: 'name',
    },
    {
      header: 'Student ID',
      accessor: 'studentId',
      sortable: true,
      sortKey: 'studentId',
    },
    {
      header: 'Enrolled Subjects',
      accessor: (row) => (
        <span className="text-sm font-semibold text-foreground">
          {row.enrolledSubjects.length} subjects
        </span>
      ),
    },
    {
      header: 'Leaderboard Points',
      accessor: (row) => (
        <span className="text-sm font-bold text-foreground">
          {row.totalPoints} pts
        </span>
      ),
      sortable: true,
      sortKey: 'totalPoints',
    },
    {
      header: 'Actions',
      accessor: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openProfileModal(row)}
            title="View Profile"
            className="p-2"
          >
            <Eye className="h-4 w-4 text-accent" />
          </Button>
          <Link href={`/teacher/student-card/${row.id}`}>
            <Button
              variant="ghost"
              size="sm"
              title="Print Student Card"
              className="p-2"
            >
              <GraduationCap className="h-4 w-4 text-emerald-500" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEditModal(row)}
            title="Edit Student"
            className="p-2"
          >
            <Edit className="h-4 w-4 text-muted hover:text-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openDeleteModal(row)}
            title="Delete Student"
            className="p-2"
          >
            <Trash2 className="h-4 w-4 text-error" />
          </Button>
        </div>
      ),
    },
  ];

  // Calculations for profile detail view
  const profileDetails = React.useMemo(() => {
    if (!selectedStudent) return null;

    const studentGrades = grades.filter((g) => g.studentId === selectedStudent.id);
    const avgScore =
      studentGrades.length > 0
        ? Math.round(
            (studentGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0) /
              studentGrades.length)
          )
        : 0;

    // Subjects enrolled detail
    const studentSubjects = subjects.filter((sub) =>
      selectedStudent.enrolledSubjects.includes(sub.id)
    );

    return {
      studentGrades,
      avgScore,
      studentSubjects,
    };
  }, [selectedStudent, grades, subjects]);

  return (
    <div className="space-y-6">
      {/* Title & Add Student trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
            Student Directory
          </h1>
          <p className="text-muted text-sm font-medium">
            Manage your classroom rosters, edit profiles, and examine individual report cards.
          </p>
        </div>
        <Button
          onClick={openAddModal}
          className="flex items-center gap-2 self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {/* Directory filter toolbar */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-muted/60 pointer-events-none select-none" />
            <input
              type="text"
              placeholder="Search students by name, email, or Student ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-border bg-card text-foreground font-sans text-sm focus:outline-none focus:border-accent/80 focus:ring-1 focus:ring-accent/80 transition"
            />
          </div>
        </CardContent>
      </Card>

      {/* Directory Table */}
      <Table
        columns={columns}
        data={students}
        searchQuery={searchQuery}
        searchFilter={handleSearchFilter}
        itemsPerPage={7}
      />

      {/* Modal - Add Student */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Student">
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="John Smith"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            icon={<User className="h-4 w-4" />}
            error={errors.name}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="john@peerstack.com"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            icon={<Mail className="h-4 w-4" />}
            error={errors.email}
          />
          <Input
            label="Student ID"
            placeholder="STU000"
            value={formStudentId}
            onChange={(e) => setFormStudentId(e.target.value)}
            icon={<Fingerprint className="h-4 w-4" />}
            error={errors.studentId}
          />

          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">
              Enroll in Subjects
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-border rounded-xl p-3 max-h-[150px] overflow-y-auto bg-muted/5">
              {subjects.map((sub) => {
                const isChecked = formEnrolled.includes(sub.id);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubjectEnroll(sub.id)}
                    className="flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground text-left p-1 rounded-lg hover:bg-muted/10 transition cursor-pointer"
                  >
                    {isChecked ? (
                      <CheckSquare className="h-4 w-4 text-accent shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-muted shrink-0" />
                    )}
                    <span className="truncate">{sub.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
            <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Student</Button>
          </div>
        </form>
      </Modal>

      {/* Modal - Edit Student */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Student Profile">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="John Smith"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            icon={<User className="h-4 w-4" />}
            error={errors.name}
          />
          <Input
            label="Email Address"
            type="email"
            placeholder="john@peerstack.com"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            icon={<Mail className="h-4 w-4" />}
            error={errors.email}
          />
          <Input
            label="Student ID"
            placeholder="STU000"
            value={formStudentId}
            onChange={(e) => setFormStudentId(e.target.value)}
            icon={<Fingerprint className="h-4 w-4" />}
            error={errors.studentId}
          />

          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wider text-muted uppercase">
              Enroll in Subjects
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border border-border rounded-xl p-3 max-h-[150px] overflow-y-auto bg-muted/5">
              {subjects.map((sub) => {
                const isChecked = formEnrolled.includes(sub.id);
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => toggleSubjectEnroll(sub.id)}
                    className="flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground text-left p-1 rounded-lg hover:bg-muted/10 transition cursor-pointer"
                  >
                    {isChecked ? (
                      <CheckSquare className="h-4 w-4 text-accent shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-muted shrink-0" />
                    )}
                    <span className="truncate">{sub.name}</span>
                  </button>
                );
              })}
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

      {/* Modal - Delete Confirmation */}
      <Modal isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} title="Remove Student">
        <div className="space-y-4">
          <p className="text-sm text-foreground/90">
            Are you sure you want to remove <strong className="text-foreground">{selectedStudent?.name}</strong>? All grades, points, and score records associated with this student will be permanently deleted. This action cannot be undone.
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

      {/* Modal - Profile Detail Viewer */}
      <Modal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} title="Student Report Card">
        {selectedStudent && profileDetails && (
          <div className="space-y-6">
            {/* Header info card */}
            <div className="flex items-center gap-4 bg-muted/5 border border-border p-4 rounded-2xl">
              <img
                src={selectedStudent.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                alt={selectedStudent.name}
                className="h-16 w-16 rounded-full object-cover border-2 border-accent"
              />
              <div className="flex-1 min-w-0 leading-tight">
                <h4 className="font-display text-lg font-bold text-foreground truncate">
                  {selectedStudent.name}
                </h4>
                <p className="text-xs text-muted truncate mt-0.5">{selectedStudent.email}</p>
                <div className="flex gap-2.5 mt-2">
                  <Badge variant="neutral">{selectedStudent.studentId}</Badge>
                  <Badge variant="info">{selectedStudent.totalPoints} total pts</Badge>
                </div>
              </div>
            </div>

            {/* General performance aggregates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border border-border/80 bg-muted/5 rounded-2xl text-center">
                <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                  Class Average Score
                </span>
                <p className="text-3xl font-extrabold text-accent mt-1">
                  {profileDetails.avgScore}%
                </p>
              </div>
              <div className="p-4 border border-border/80 bg-muted/5 rounded-2xl text-center">
                <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                  Enrolled Subjects
                </span>
                <p className="text-3xl font-extrabold text-foreground mt-1">
                  {selectedStudent.enrolledSubjects.length}
                </p>
              </div>
            </div>

            {/* Subject details */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Award className="h-4 w-4 text-accent" />
                Academic Grade Book
              </h5>
              <div className="border border-border/80 rounded-xl overflow-hidden bg-card divide-y divide-border/60">
                {profileDetails.studentGrades.length > 0 ? (
                  profileDetails.studentGrades.map((grade) => (
                    <div key={grade.id} className="p-3.5 flex items-center justify-between hover:bg-muted/5 transition">
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm text-foreground truncate">{grade.examTitle}</span>
                        <span className="text-[10px] text-muted font-medium mt-0.5">{grade.subjectName} • {grade.gradeDate}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-sm text-foreground">
                          {grade.score}/{grade.maxScore} ({Math.round((grade.score / grade.maxScore) * 100)}%)
                        </span>
                        <Badge variant={grade.status === 'Pass' ? 'success' : 'error'}>
                          {grade.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-muted">
                    No graded exams yet.
                  </div>
                )}
              </div>
            </div>

            {/* Close button */}
            <div className="flex justify-end gap-3 pt-4 border-t border-border/60">
              <Link href={`/teacher/student-card/${selectedStudent.id}`}>
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" /> Print Student Card
                </Button>
              </Link>
              <Button variant="secondary" onClick={() => setIsProfileOpen(false)}>Close Report</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
