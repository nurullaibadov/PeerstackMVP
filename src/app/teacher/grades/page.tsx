'use client';

import React, { useState } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { ClipboardList, Save, CheckCircle, Search, HelpCircle, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TeacherGrades() {
  const { exams, students, grades, enterGrade } = useLms();

  // Filter completed exams for grading
  const gradableExams = React.useMemo(() => {
    return exams.filter((e) => e.status === 'completed');
  }, [exams]);

  const [selectedExamId, setSelectedExamId] = useState(gradableExams[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Temporary score fields state for inputs
  const [inputScores, setInputScores] = useState<Record<string, number>>({});
  const [successStatus, setSuccessStatus] = useState<Record<string, boolean>>({});

  const selectedExam = React.useMemo(() => {
    return exams.find((e) => e.id === selectedExamId);
  }, [exams, selectedExamId]);

  // Find students enrolled in the subject of the selected exam
  const eligibleStudents = React.useMemo(() => {
    if (!selectedExam) return [];
    
    return students
      .filter((s) => s.enrolledSubjects.includes(selectedExam.subjectId))
      .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.studentId.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [students, selectedExam, searchQuery]);

  // Handle score input change
  const handleScoreChange = (studentId: string, val: string, maxScore: number) => {
    const num = Math.min(maxScore, Math.max(0, parseInt(val) || 0));
    setInputScores({
      ...inputScores,
      [studentId]: num,
    });
  };

  // Submit individual grade record
  const handleSaveGrade = (studentId: string) => {
    if (!selectedExam) return;
    const score = inputScores[studentId] ?? 0;
    
    enterGrade(studentId, selectedExam.id, score);
    
    // Visual feedback
    setSuccessStatus({
      ...successStatus,
      [studentId]: true,
    });
    setTimeout(() => {
      setSuccessStatus((prev) => ({
        ...prev,
        [studentId]: false,
      }));
    }, 1800);
  };

  // Auto-fill initial values when changing exams
  React.useEffect(() => {
    if (!selectedExam) return;
    const initialScores: Record<string, number> = {};
    
    students.forEach((s) => {
      const match = grades.find((g) => g.studentId === s.id && g.examId === selectedExam.id);
      if (match) {
        initialScores[s.id] = match.score;
      } else {
        initialScores[s.id] = 0;
      }
    });

    setInputScores(initialScores);
    setSuccessStatus({});
  }, [selectedExamId, grades, students, selectedExam]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          Academic Grade Book
        </h1>
        <p className="text-muted text-sm font-medium">
          Enter score credentials for historic exams, inspect classroom GPA marks, and review status tags.
        </p>
      </div>

      {gradableExams.length === 0 ? (
        <Card className="p-8 text-center bg-muted/5 border border-border/80 rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <ClipboardList className="h-12 w-12 text-muted/60" />
            <h3 className="font-display text-lg font-bold text-foreground">No Completed Exams</h3>
            <p className="text-sm text-muted max-w-sm">
              You must schedule and complete exams in the <strong>Exams Section</strong> before recording student scores.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
          {/* Sidebar selector */}
          <div className="space-y-4 lg:col-span-1">
            <Card>
              <CardHeader>
                <h3 className="font-display text-base font-bold text-foreground flex items-center gap-2">
                  <ClipboardList className="h-4.5 w-4.5 text-accent" />
                  Select Exam
                </h3>
              </CardHeader>
              <CardContent className="p-4 space-y-2">
                {gradableExams.map((exam) => {
                  const isSelected = exam.id === selectedExamId;
                  return (
                    <button
                      key={exam.id}
                      onClick={() => setSelectedExamId(exam.id)}
                      className={`w-full text-left p-3 rounded-xl border text-sm font-medium transition cursor-pointer select-none ${
                        isSelected
                          ? 'border-accent bg-accent/5 text-accent dark:bg-accent/10'
                          : 'border-border bg-card text-foreground hover:bg-muted/10'
                      }`}
                    >
                      <p className="font-bold truncate">{exam.title}</p>
                      <p className="text-xs text-muted truncate mt-0.5">{exam.subjectName}</p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Grades Matrix */}
          <div className="lg:col-span-2">
            {selectedExam && (
              <Card className="h-full">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                      {selectedExam.title} Ledger
                    </h3>
                    <p className="text-xs text-muted font-medium">
                      Subject: {selectedExam.subjectName} • Max Score: {selectedExam.maxScore} points
                    </p>
                  </div>
                  <div className="relative w-full sm:w-56">
                    <Search className="absolute left-3 top-3.5 h-3.5 w-3.5 text-muted pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-border bg-card text-foreground font-sans text-xs rounded-xl focus:outline-none focus:border-accent"
                    />
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  <div className="divide-y divide-border/60">
                    {eligibleStudents.map((student) => {
                      const gradeRecord = grades.find(
                        (g) => g.studentId === student.id && g.examId === selectedExam.id
                      );
                      const currentInputValue = inputScores[student.id] ?? 0;
                      const hasSucceeded = successStatus[student.id];

                      return (
                        <div
                          key={student.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 hover:bg-muted/5 transition"
                        >
                          {/* Student Info */}
                          <div className="flex items-center gap-3 w-60 shrink-0">
                            <img
                              src={student.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                              alt={student.name}
                              className="h-8.5 w-8.5 rounded-full object-cover border border-border shrink-0"
                            />
                            <div className="flex flex-col min-w-0 leading-tight">
                              <span className="font-bold text-sm text-foreground truncate">
                                {student.name}
                              </span>
                              <span className="text-[10px] text-muted font-semibold">
                                {student.studentId}
                              </span>
                            </div>
                          </div>

                          {/* Stats and Status */}
                          <div className="flex items-center gap-3 shrink-0">
                            {gradeRecord ? (
                              <>
                                <Badge variant={gradeRecord.status === 'Pass' ? 'success' : 'error'}>
                                  {gradeRecord.status}
                                </Badge>
                                <span className="text-xs text-muted font-semibold">
                                  Current: {gradeRecord.score}/{selectedExam.maxScore}
                                </span>
                              </>
                            ) : (
                              <Badge variant="neutral">Not Graded</Badge>
                            )}
                          </div>

                          {/* Score Input Form */}
                          <div className="flex items-center gap-2">
                            <div className="relative w-24 flex items-center">
                              <input
                                type="number"
                                min="0"
                                max={selectedExam.maxScore}
                                value={currentInputValue}
                                onChange={(e) =>
                                  handleScoreChange(student.id, e.target.value, selectedExam.maxScore)
                                }
                                className="w-full text-center py-1.5 border border-border bg-card text-foreground font-sans text-sm font-semibold rounded-lg focus:outline-none focus:border-accent"
                              />
                              <span className="absolute right-2 text-[10px] text-muted font-semibold select-none">
                                /{selectedExam.maxScore}
                              </span>
                            </div>

                            {/* Save action button */}
                            <button
                              onClick={() => handleSaveGrade(student.id)}
                              className={`p-2 rounded-lg border transition duration-200 cursor-pointer ${
                                hasSucceeded
                                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500'
                                  : 'border-border bg-card hover:bg-muted/10 text-foreground'
                              }`}
                              title="Save Grade"
                            >
                              <AnimatePresence mode="wait">
                                {hasSucceeded ? (
                                  <motion.div
                                    key="check"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="save"
                                    initial={{ scale: 0.5, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.5, opacity: 0 }}
                                  >
                                    <Save className="h-4 w-4 text-accent" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {eligibleStudents.length === 0 && (
                      <div className="p-12 text-center text-sm text-muted flex flex-col items-center gap-3">
                        <HelpCircle className="h-10 w-10 text-muted/50" />
                        <p>No students enrolled in this course subject.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
