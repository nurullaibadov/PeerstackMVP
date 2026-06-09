'use client';

import React from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Trophy, ShieldAlert, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TeacherLeaderboard() {
  const { students } = useLms();

  // Sort students by totalPoints desc
  const rankedStudents = React.useMemo(() => {
    return [...students].sort((a, b) => b.totalPoints - a.totalPoints);
  }, [students]);

  const maxPoints = rankedStudents[0]?.totalPoints || 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
          <Trophy className="h-8 w-8 text-amber-500" />
          Master Leaderboard
        </h1>
        <p className="text-muted text-sm font-medium">
          Review class-wide performance rankings based on cumulative exam scores.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-foreground">
              Class Standings
            </h3>
            <span className="text-xs text-muted font-bold">
              {rankedStudents.length} Students Ranked
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            {rankedStudents.map((student, index) => {
              const rankMedals = ['🥇', '🥈', '🥉'];
              const scorePercentage = maxPoints > 0 ? (student.totalPoints / maxPoints) * 100 : 0;
              const isTop3 = index < 3;

              return (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center gap-4 p-3 rounded-2xl border transition duration-200 ${
                    isTop3
                      ? 'bg-accent/5 border-accent/20 dark:bg-accent/10'
                      : 'bg-card border-border/80 hover:bg-muted/5'
                  }`}
                >
                  {/* Rank Badge */}
                  <div className="w-10 shrink-0 text-center flex items-center justify-center font-display font-black text-lg">
                    {index < 3 ? (
                      <span className="text-2xl select-none">{rankMedals[index]}</span>
                    ) : (
                      <span className="text-muted/80 font-bold">{index + 1}</span>
                    )}
                  </div>

                  {/* Profile Details */}
                  <div className="flex items-center gap-3 w-48 sm:w-56 shrink-0">
                    <img
                      src={student.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                      alt={student.name}
                      className="h-10 w-10 rounded-full object-cover border border-border"
                    />
                    <div className="flex flex-col min-w-0 leading-tight">
                      <span className="font-bold text-sm text-foreground truncate">
                        {student.name}
                      </span>
                      <span className="text-[10px] text-muted font-semibold tracking-wider">
                        {student.studentId}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar & Scores */}
                  <div className="flex-1 flex items-center gap-4 min-w-0">
                    <div className="flex-1 h-3 bg-muted/20 border border-border/40 rounded-full overflow-hidden hidden md:block">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${scorePercentage}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full ${
                          isTop3 ? 'bg-gradient-to-r from-accent to-indigo-500' : 'bg-accent/70'
                        }`}
                      />
                    </div>
                    
                    <div className="text-right shrink-0 w-24">
                      <span className="font-display font-extrabold text-sm text-foreground">
                        {student.totalPoints}
                      </span>
                      <span className="text-[10px] text-muted font-semibold ml-1">pts</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {rankedStudents.length === 0 && (
              <div className="text-center py-12 text-muted text-sm flex flex-col items-center gap-3">
                <ShieldAlert className="h-12 w-12 text-muted/60" />
                <p>No student ranks recorded in records.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
