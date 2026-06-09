'use client';

import React from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardHeader, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { BookOpen, User, Layers, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StudentSubjects() {
  const { currentUser, students, subjects } = useLms();

  if (!currentUser) return null;

  // Retrieve current student from context
  const student = React.useMemo(() => {
    return students.find((s) => s.id === currentUser.id);
  }, [students, currentUser]);

  // Filter subjects matching enrolled ids
  const enrolledSubjects = React.useMemo(() => {
    const enrolledIds = student?.enrolledSubjects || [];
    return subjects.filter((s) => enrolledIds.includes(s.id));
  }, [subjects, student]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          My Enrolled Subjects
        </h1>
        <p className="text-muted text-sm font-medium">
          Examine your current active semesters, view instructors, and verify curriculum timelines.
        </p>
      </div>

      {enrolledSubjects.length === 0 ? (
        <Card className="p-8 text-center bg-muted/5 border border-border/80 rounded-2xl">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <BookOpen className="h-12 w-12 text-muted/60" />
            <h3 className="font-display text-lg font-bold text-foreground">No Enrolled Subjects</h3>
            <p className="text-sm text-muted max-w-sm">
              You are not currently enrolled in any course subjects. Please contact your instructor Jane Doe to assign your courses.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {enrolledSubjects.map((sub, idx) => (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="h-full flex flex-col justify-between" hoverEffect={true}>
                <CardHeader>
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
                </CardHeader>
                <CardContent className="space-y-3 pb-6">
                  <div className="flex items-center justify-between text-sm text-foreground/80 font-medium">
                    <span className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted" /> Instructor
                    </span>
                    <strong className="text-foreground font-bold">{sub.teacherName}</strong>
                  </div>
                  <div className="flex items-center justify-between text-sm text-foreground/80 font-medium border-t border-border/30 pt-3">
                    <span className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-muted" /> Lecturing Hours
                    </span>
                    <strong className="text-foreground font-bold">{sub.lessonCount} lectures</strong>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
