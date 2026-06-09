export type UserRole = 'student' | 'teacher';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  facePhoto?: string;
  studentId?: string; // Only for students
}

export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  avatar?: string;
  facePhoto?: string;
  enrolledSubjects: string[]; // Subject IDs
  totalPoints: number; // Sum of exam scores for leaderboard
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  teacherName: string;
  lessonCount: number;
  status: 'active' | 'inactive';
}

export interface Exam {
  id: string;
  subjectId: string;
  subjectName: string;
  title: string;
  date: string; // ISO date string (YYYY-MM-DD)
  maxScore: number;
  status: 'upcoming' | 'completed' | 'missed';
}

export interface Grade {
  id: string;
  studentId: string;
  studentName: string;
  examId: string;
  examTitle: string;
  subjectId: string;
  subjectName: string;
  score: number;
  maxScore: number;
  gradeDate: string;
  status: 'Pass' | 'Fail';
}

export interface Activity {
  id: string;
  text: string;
  timestamp: string; // Relative or full timestamp
  type: 'student' | 'grade' | 'exam' | 'subject' | 'settings';
}

export interface DashboardStats {
  totalStudents: number;
  activeSubjects: number;
  upcomingExamsCount: number;
  averageClassScore: number;
}
