'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useLms } from '../../context/LmsContext';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { BookOpen, Calendar, GraduationCap, Award, Compass, ArrowRight, ShieldCheck, Play, HelpCircle, Trophy, Sparkles, CheckCircle, Clock, Fingerprint, Camera, Upload } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// Simple quiz questions
const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is the time complexity of searching in a balanced Binary Search Tree (BST)?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answer: "O(log n)"
  },
  {
    id: 2,
    question: "Which of the following is NOT a fundamental concept of Object-Oriented Programming (OOP)?",
    options: ["Encapsulation", "Compilation", "Inheritance", "Polymorphism"],
    answer: "Compilation"
  },
  {
    id: 3,
    question: "In web protocols, what does HTTP stand for?",
    options: ["Hypertext Transfer Protocol", "Hypertext Terminal Protocol", "High Transfer Tech Protocol", "Hyper Transfer Text Protocol"],
    answer: "Hypertext Transfer Protocol"
  }
];

export default function StudentDashboard() {
  const { currentUser, students, exams, grades, enterGrade, uploadFacePhoto } = useLms();
  const [isMounted, setIsMounted] = useState(false);

  // Quiz state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [scoreCount, setScoreCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Face ID upload states
  const [uploadingFace, setUploadingFace] = useState(false);
  const [faceSuccess, setFaceSuccess] = useState(false);
  const [faceError, setFaceError] = useState('');

  const handleFaceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUser) return;
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadingFace(true);
      setFaceError('');
      setFaceSuccess(false);
      try {
        const res = await uploadFacePhoto(currentUser.id, file);
        if (res.success) {
          setFaceSuccess(true);
          setTimeout(() => setFaceSuccess(false), 3000);
        } else {
          setFaceError(res.error || 'Failed to upload face photo.');
        }
      } catch (err) {
        setFaceError('Server connection failed.');
      } finally {
        setUploadingFace(false);
      }
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!currentUser) return null;

  // Retrieve fresh data for current student from context
  const student = useMemo(() => {
    return students.find((s) => s.id === currentUser.id);
  }, [students, currentUser]);

  const enrolledSubjectIds = student?.enrolledSubjects || [];

  // Calculations
  const enrolledCount = enrolledSubjectIds.length;

  const studentUpcomingExams = useMemo(() => {
    return exams.filter((e) => e.status === 'upcoming' && enrolledSubjectIds.includes(e.subjectId));
  }, [exams, enrolledSubjectIds]);

  const studentGrades = useMemo(() => {
    return grades.filter((g) => g.studentId === currentUser.id);
  }, [grades, currentUser]);

  const avgScore = useMemo(() => {
    if (studentGrades.length === 0) return 0;
    const totalPercentage = studentGrades.reduce((sum, g) => sum + (g.score / g.maxScore) * 100, 0);
    return Math.round(totalPercentage / studentGrades.length);
  }, [studentGrades]);

  // Format Recharts performance data
  const chartData = useMemo(() => {
    return studentGrades.map((g, idx) => ({
      name: g.examTitle.split(' ')[0], // short name
      score: Math.round((g.score / g.maxScore) * 100),
    }));
  }, [studentGrades]);

  // Calculate badges achieved based on score metrics
  const achievements = useMemo(() => {
    const list = [];
    if (avgScore >= 90) {
      list.push({ title: 'Summa Cum Laude', desc: 'Maintained an average score of 90% or above', color: 'from-amber-500 to-yellow-400', icon: Trophy });
    }
    if (studentGrades.length >= 3) {
      list.push({ title: 'Frequent Flyer', desc: 'Completed 3 or more exams', color: 'from-indigo-500 to-purple-500', icon: Sparkles });
    }
    if (studentGrades.some(g => (g.score / g.maxScore) === 1)) {
      list.push({ title: 'Flawless Victory', desc: 'Scored 100% on any exam', color: 'from-emerald-500 to-teal-400', icon: Award });
    }
    return list;
  }, [avgScore, studentGrades]);

  const handleNextQuizQuestion = () => {
    if (selectedAnswer === QUIZ_QUESTIONS[quizStep].answer) {
      setScoreCount(prev => prev + 1);
    }

    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setQuizFinished(true);
      // Award grade to student for passing practice test (CS practice subject ID)
      const calculatedScore = Math.round(((scoreCount + (selectedAnswer === QUIZ_QUESTIONS[quizStep].answer ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);
      
      // Seed grade silently into db if student wants to submit practice exam
      if (enterGrade) {
        // Let's seed a mock exam id or choose standard math midterm/cs challenge
        const targetExam = exams.find(e => e.title.includes('CS') || e.title.includes('Coding')) || exams[0];
        if (targetExam) {
          enterGrade(currentUser.id, targetExam.id, calculatedScore);
        }
      }
    }
  };

  const resetQuiz = () => {
    setShowQuiz(false);
    setQuizStep(0);
    setSelectedAnswer(null);
    setScoreCount(0);
    setQuizFinished(false);
  };

  // Motivational quote based on average
  const getMotivationalText = (score: number) => {
    if (score === 0) return 'Get started by attending classes and writing your first exam!';
    if (score >= 90) return 'Incredible work! You are performing at the highest academic echelon. Keep shining!';
    if (score >= 75) return 'Great progress! Your understanding is solid. Aim for the stars!';
    if (score >= 60) return 'Good job! You are passing. A bit more focus and you will enter the elite ranks.';
    return 'Do not worry! Speak to Jane Doe for extra studies. You can do this!';
  };

  const stats = [
    {
      label: 'Enrolled Courses',
      value: enrolledCount,
      icon: BookOpen,
      color: 'text-blue-500 bg-blue-500/10',
      path: '/student/my-subjects',
    },
    {
      label: 'Upcoming Tests',
      value: studentUpcomingExams.length,
      icon: Calendar,
      color: 'text-amber-500 bg-amber-500/10',
      path: '/student/my-exams',
    },
    {
      label: 'GPA Score (Avg)',
      value: `${avgScore}%`,
      icon: GraduationCap,
      color: 'text-emerald-500 bg-emerald-500/10',
      path: '/student/my-grades',
    },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-accent p-8 text-white shadow-xl border border-white/10"
      >
        <div className="absolute right-0 bottom-0 h-44 w-44 translate-y-12 translate-x-12 rounded-full bg-white/5 blur-xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 h-32 w-32 -translate-y-10 rounded-full bg-white/5 blur-lg pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-xl">
          <Badge className="bg-white/15 text-white border-white/20 px-3.5 py-1 text-xs">
            Student Portal
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Welcome back, {student?.name || currentUser.name}!
          </h1>
          <p className="text-white/80 text-sm md:text-base font-medium leading-relaxed">
            Ready to learn? You have {studentUpcomingExams.length} upcoming exams this month. Make sure to review your lecture notes.
          </p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-3">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link href={stat.path}>
                <Card hoverEffect={true} className="glass border-border/80 rounded-2xl shadow-sm">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-1.5">
                      <span className="text-xs text-muted font-semibold uppercase tracking-wider">
                        {stat.label}
                      </span>
                      <h3 className="text-2xl font-bold text-foreground">
                        {stat.value}
                      </h3>
                      <span className="text-xs font-bold text-accent hover:underline flex items-center gap-1">
                        View Details
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                    <div className={`p-3 rounded-2xl ${stat.color} shrink-0`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Main Grid: Analytics & Practice Modules */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        
        {/* Academic Analytics Visualizer */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 space-y-6"
        >
          <Card className="glass border border-border/80 shadow-lg rounded-3xl overflow-hidden">
            <CardContent className="p-6 space-y-6">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                    <Compass className="h-5 w-5 text-accent" />
                    Academic Analytics Visualizer
                  </h3>
                  <p className="text-xs text-muted font-medium">
                    Detailed progression curves of your exam submissions
                  </p>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-0.5 font-bold">
                  Avg GPA: {avgScore}%
                </Badge>
              </div>

              {/* Responsive Chart */}
              <div className="h-64 w-full pr-4">
                {isMounted && chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="var(--muted)" fontSize={11} domain={[0, 100]} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)', 
                          borderColor: 'var(--border)', 
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: 'var(--foreground)'
                        }} 
                      />
                      <Area type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2} fillOpacity={1} fill="url(#scoreColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center border-2 border-dashed border-border/40 rounded-2xl text-xs text-muted">
                    No grading submissions completed yet to plot analytics.
                  </div>
                )}
              </div>

              {/* Motivational Banner */}
              <div className="p-4 rounded-2xl border border-accent/15 bg-accent/5 dark:bg-accent/10 flex gap-3">
                <ShieldCheck className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-bold text-foreground">Weekly Standing Report</span>
                  <p className="text-xs text-muted leading-relaxed font-semibold">
                    {getMotivationalText(avgScore)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Practice Module & Upcoming Exam feed */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Confetti & Practice Quiz card */}
          <Card className="glass border border-border/80 shadow-lg rounded-3xl overflow-hidden relative">
            <CardContent className="p-6">
              <AnimatePresence mode="wait">
                {!showQuiz ? (
                  <motion.div
                    key="start"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                        <Play className="h-5 w-5 text-accent" />
                        Practice Quiz Module
                      </h3>
                      <p className="text-xs text-muted font-medium">Test your knowledge and update your grades instantly</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-muted/10 border border-border/60 text-xs font-semibold text-muted leading-relaxed flex items-start gap-2">
                      <HelpCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                      <span>Answer 3 quick Computer Science questions. Passing automatically posts a practice score in your grades directory!</span>
                    </div>

                    <Button onClick={() => setShowQuiz(true)} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-accent to-indigo-500 hover:from-accent/95 hover:to-indigo-500/95 shadow-md">
                      Start Practice Exam
                    </Button>
                  </motion.div>
                ) : quizFinished ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center space-y-4 py-4"
                  >
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                      <CheckCircle className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-display text-lg font-bold">Quiz Complete!</h4>
                      <p className="text-xs text-muted mt-1">You scored {scoreCount} out of {QUIZ_QUESTIONS.length}</p>
                    </div>

                    <div className="p-3 bg-accent/5 rounded-xl border border-accent/15 text-xs text-foreground font-semibold">
                      Your score has been updated in your Grade standings!
                    </div>

                    <Button onClick={resetQuiz} className="w-full py-2.5 bg-muted text-foreground hover:bg-muted/80">
                      Close practice
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="question"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-4"
                  >
                    <div className="flex justify-between items-center border-b border-border/40 pb-2">
                      <span className="text-[10px] font-bold text-accent uppercase tracking-wider">
                        Question {quizStep + 1} of {QUIZ_QUESTIONS.length}
                      </span>
                      <span className="text-[10px] font-bold text-muted flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> Practice mode
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-foreground leading-relaxed min-h-[48px]">
                      {QUIZ_QUESTIONS[quizStep].question}
                    </h4>

                    <div className="space-y-2.5">
                      {QUIZ_QUESTIONS[quizStep].options.map((option) => (
                        <button
                          key={option}
                          onClick={() => setSelectedAnswer(option)}
                          className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition-all ${
                            selectedAnswer === option
                              ? 'border-accent bg-accent/5 text-accent shadow-sm'
                              : 'border-border bg-card text-foreground hover:border-muted'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>

                    <Button
                      onClick={handleNextQuizQuestion}
                      disabled={!selectedAnswer}
                      className="w-full py-2.5 mt-2"
                    >
                      {quizStep < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'Finish Quiz'}
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          {/* Verified Face ID & Digital Student Card */}
          <Card className="glass border border-border/80 shadow-lg rounded-3xl overflow-hidden">
            <CardContent className="p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-accent animate-pulse" />
                  Biometric Face ID Verification
                </h3>
                <p className="text-xs text-muted font-medium">Verify your identity and generate your printable student card</p>
              </div>

              <div className="flex flex-col items-center justify-center p-4 border border-dashed border-border/60 rounded-2xl bg-muted/5 relative group">
                {student?.facePhoto || currentUser.facePhoto ? (
                  <div className="relative">
                    <img
                      src={student?.facePhoto || currentUser.facePhoto}
                      alt="Verified Face ID"
                      className="w-32 h-32 rounded-2xl object-cover border-2 border-emerald-500 shadow-md group-hover:opacity-90 transition-opacity"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white rounded-full p-1 border border-background shadow">
                      <CheckCircle className="h-4 w-4" />
                    </div>
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-2xl bg-muted/10 border-2 border-dashed border-border flex flex-col items-center justify-center text-muted gap-2">
                    <Camera className="h-8 w-8 text-muted/60" />
                    <span className="text-[10px] font-semibold text-muted/80">No Face ID</span>
                  </div>
                )}

                <div className="mt-4 w-full text-center">
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-border hover:border-muted rounded-xl bg-card cursor-pointer text-xs font-bold text-muted hover:text-foreground transition-all duration-200 w-full">
                    <Upload className="h-3.5 w-3.5" />
                    {student?.facePhoto || currentUser.facePhoto ? 'Update Face Photo' : 'Upload Face Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFaceUpload}
                      disabled={uploadingFace}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {uploadingFace && (
                <div className="flex items-center justify-center gap-2 py-1 text-xs font-medium text-accent">
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
                  Uploading biometric face photo...
                </div>
              )}

              {faceError && (
                <div className="text-[11px] text-error font-semibold text-center bg-error/10 border border-error/20 p-2.5 rounded-xl">
                  {faceError}
                </div>
              )}

              {faceSuccess && (
                <div className="text-[11px] text-emerald-500 font-semibold text-center bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
                  Face photo verified and updated!
                </div>
              )}

              <div className="border-t border-border/40 pt-4">
                <Link href="/student/student-card" className="w-full">
                  <Button className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-xl shadow-md transition-all duration-300">
                    <GraduationCap className="h-4.5 w-4.5" />
                    Print Digital Student Card
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Achievement & Badges Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="glass border border-border/80 shadow-lg rounded-3xl overflow-hidden">
          <CardContent className="p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                Unlocked Academic Achievements
              </h3>
              <p className="text-xs text-muted font-medium">Verify your unlocked badge tags below</p>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 pt-2">
              {achievements.map((achievement) => {
                const Icon = achievement.icon;
                return (
                  <div
                    key={achievement.title}
                    className="p-4 rounded-2xl border border-border/80 bg-muted/5 flex items-start gap-3 hover:bg-muted/10 transition"
                  >
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${achievement.color} text-white`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="flex flex-col gap-0.5 leading-none">
                      <span className="text-sm font-bold text-foreground">{achievement.title}</span>
                      <p className="text-[10px] text-muted font-medium mt-1 leading-normal">{achievement.desc}</p>
                    </div>
                  </div>
                );
              })}

              {achievements.length === 0 && (
                <div className="col-span-3 text-center py-6 text-xs text-muted font-medium bg-muted/5 rounded-2xl border border-dashed border-border/50">
                  Complete exams with top scores to unlock visual achievements and show badges!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
