'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Student, Subject, Exam, Grade, Activity, UserRole } from '../types';

interface LmsContextType {
  currentUser: User | null;
  token: string | null;
  students: Student[];
  subjects: Subject[];
  exams: Exam[];
  grades: Grade[];
  activities: Activity[];
  loading: boolean;
  
  // Authentication
  login: (email: string, password?: string) => Promise<{ success: boolean; role?: UserRole; error?: string }>;
  loginWithFace: (email: string, faceDescriptor: number[]) => Promise<{ success: boolean; role?: UserRole; error?: string }>;
  registerUser: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
  uploadFacePhoto: (userId: string, file: File) => Promise<{ success: boolean; error?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  
  // Course (Subject) CRUD (Teacher)
  addSubject: (subject: { name: string; code: string; description?: string; lessonCount?: number }) => Promise<void>;
  updateSubject: (subject: Subject) => Promise<void>;
  deleteSubject: (id: string) => Promise<void>;
  
  // Student CRUD (Teacher)
  addStudent: (student: { name: string; email: string; studentId: string; enrolledSubjects?: string[]; avatar?: string }) => Promise<void>;
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  
  // Cohort CRUD & Membership
  cohorts: any[];
  addCohort: (cohort: { name: string; description?: string; startDate?: string; endDate?: string }) => Promise<void>;
  updateCohort: (id: string, data: any) => Promise<void>;
  deleteCohort: (id: string) => Promise<void>;
  addStudentToCohort: (cohortId: string, studentId: string) => Promise<void>;
  removeStudentFromCohort: (cohortId: string, studentId: string) => Promise<void>;

  // Exam Operations
  addExam: (exam: { title: string; maxScore: number; date: string; subjectId: string }) => Promise<void>;
  deleteExam: (id: string) => Promise<void>;
  enterGrade: (studentId: string, examId: string, score: number) => Promise<void>;
  
  // Refresh Data helper
  refreshData: () => Promise<void>;
}

const LmsContext = createContext<LmsContextType | undefined>(undefined);

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || `${BACKEND_URL}/api`;

export const LmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize Auth state from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('peerstack_token');
    const savedUser = localStorage.getItem('peerstack_user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Fetch relevant data based on role when token/currentUser changes
  useEffect(() => {
    if (token && currentUser) {
      refreshData();
    } else {
      setStudents([]);
      setSubjects([]);
      setCohorts([]);
      setExams([]);
      setGrades([]);
      setActivities([]);
    }
  }, [token, currentUser]);

  const refreshData = async () => {
    if (!token || !currentUser) return;
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      if (currentUser.role === 'teacher' || currentUser.role === 'ADMIN' as any) {
        // 1. Fetch teacher subjects
        const resCourses = await fetch(`${API_URL}/teacher/courses`, { headers });
        if (resCourses.ok) {
          const data = await resCourses.json();
          setSubjects(data.courses.map((c: any) => ({
            id: c.id,
            name: c.name,
            code: c.code,
            teacherName: c.teacher?.name || 'Teacher',
            lessonCount: c.lessonCount,
            status: c.status?.toLowerCase() === 'active' ? 'active' : 'inactive'
          })));
        }

        // 2. Fetch cohorts
        const resCohorts = await fetch(`${API_URL}/teacher/cohorts`, { headers });
        if (resCohorts.ok) {
          const data = await resCohorts.json();
          setCohorts(data.cohorts);
        }

        // 3. Fetch students directory
        const resStudents = await fetch(`${API_URL}/teacher/students`, { headers });
        if (resStudents.ok) {
          const data = await resStudents.json();
          setStudents(data.students.map((s: any) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            studentId: s.studentCode || 'N/A',
            avatar: s.avatar ? `${BACKEND_URL}${s.avatar}` : undefined,
            facePhoto: s.facePhoto ? `${BACKEND_URL}${s.facePhoto}` : undefined,
            enrolledSubjects: [],
            totalPoints: 0
          })));
        }

        // 4. Fetch dashboard metrics & activities
        const resStats = await fetch(`${API_URL}/teacher/dashboard-stats`, { headers });
        if (resStats.ok) {
          const data = await resStats.json();
          setActivities(data.activities.map((act: any) => ({
            id: act.id,
            text: act.text,
            timestamp: new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: act.type
          })));
        }
      } else {
        // Student endpoints
        // 1. Enrolled courses
        const resCourses = await fetch(`${API_URL}/student/courses`, { headers });
        if (resCourses.ok) {
          const data = await resCourses.json();
          setSubjects(data.courses.map((c: any) => ({
            id: c.id,
            name: c.name,
            code: c.code,
            teacherName: c.teacher?.name || 'Teacher',
            lessonCount: c.lessonCount,
            status: 'active'
          })));
        }

        // 2. Enrolled cohorts
        const resCohorts = await fetch(`${API_URL}/student/cohorts`, { headers });
        if (resCohorts.ok) {
          const data = await resCohorts.json();
          setCohorts(data.cohorts);
        }

        // 3. Student grades
        const resGrades = await fetch(`${API_URL}/student/grades`, { headers });
        if (resGrades.ok) {
          const data = await resGrades.json();
          setGrades(data.grades.map((g: any) => ({
            id: g.id,
            studentId: currentUser.id,
            studentName: currentUser.name,
            examId: g.examId,
            examTitle: g.exam?.title || 'Exam',
            subjectId: g.exam?.subjectId || '',
            subjectName: g.exam?.subject?.name || '',
            score: g.score,
            maxScore: g.exam?.maxScore || 100,
            gradeDate: new Date(g.gradedAt).toISOString().split('T')[0],
            status: g.status === 'PASS' ? 'Pass' : 'Fail'
          })));
        }

        // 4. Leaderboard
        const resLeaderboard = await fetch(`${API_URL}/student/leaderboard`, { headers });
        if (resLeaderboard.ok) {
          const data = await resLeaderboard.json();
          setStudents(data.leaderboard.map((s: any) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            studentId: s.studentCode || 'N/A',
            avatar: s.avatar ? `${BACKEND_URL}${s.avatar}` : undefined,
            facePhoto: s.facePhoto ? `${BACKEND_URL}${s.facePhoto}` : undefined,
            enrolledSubjects: [],
            totalPoints: s.totalPoints
          })));
        }
      }
    } catch (err) {
      console.error('Error refreshing data from API:', err);
    }
  };

  // Auth Operations
  const login = async (email: string, password?: string): Promise<{ success: boolean; role?: UserRole; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }

      const roleMapped: UserRole = data.user.role.toLowerCase() === 'teacher' ? 'teacher' : 'student';

      const userObj: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: roleMapped,
        studentId: data.user.studentCode || undefined,
        avatar: data.user.avatar ? `${BACKEND_URL}${data.user.avatar}` : undefined,
        facePhoto: data.user.facePhoto ? `${BACKEND_URL}${data.user.facePhoto}` : undefined
      };

      setToken(data.token);
      setCurrentUser(userObj);
      localStorage.setItem('peerstack_token', data.token);
      localStorage.setItem('peerstack_user', JSON.stringify(userObj));

      return { success: true, role: roleMapped };
    } catch (err: any) {
      return { success: false, error: err.message || 'Connection error to backend server' };
    }
  };

  const loginWithFace = async (email: string, faceDescriptor: number[]): Promise<{ success: boolean; role?: UserRole; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/face-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, faceDescriptor })
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Face ID Login failed' };
      }

      const roleMapped: UserRole = data.user.role.toLowerCase() === 'teacher' ? 'teacher' : 'student';

      const userObj: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: roleMapped,
        studentId: data.user.studentCode || undefined,
        avatar: data.user.avatar ? `${BACKEND_URL}${data.user.avatar}` : undefined,
        facePhoto: data.user.facePhoto ? `${BACKEND_URL}${data.user.facePhoto}` : undefined
      };

      setToken(data.token);
      setCurrentUser(userObj);
      localStorage.setItem('peerstack_token', data.token);
      localStorage.setItem('peerstack_user', JSON.stringify(userObj));

      return { success: true, role: roleMapped };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend server' };
    }
  };


  const registerUser = async (formData: FormData): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Registration failed' };
      }

      const roleMapped: UserRole = data.user.role.toLowerCase() === 'teacher' ? 'teacher' : 'student';

      const userObj: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: roleMapped,
        studentId: data.user.studentCode || undefined,
        avatar: data.user.avatar ? `${BACKEND_URL}${data.user.avatar}` : undefined,
        facePhoto: data.user.facePhoto ? `${BACKEND_URL}${data.user.facePhoto}` : undefined
      };

      setToken(data.token);
      setCurrentUser(userObj);
      localStorage.setItem('peerstack_token', data.token);
      localStorage.setItem('peerstack_user', JSON.stringify(userObj));

      return { success: true };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend server' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('peerstack_token');
    localStorage.removeItem('peerstack_user');
  };

  const updateProfile = async (formData: FormData): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Profile update failed' };
      }

      const roleMapped: UserRole = data.user.role.toLowerCase() === 'teacher' ? 'teacher' : 'student';

      const userObj: User = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: roleMapped,
        studentId: data.user.studentCode || undefined,
        avatar: data.user.avatar ? `${BACKEND_URL}${data.user.avatar}` : undefined,
        facePhoto: data.user.facePhoto ? `${BACKEND_URL}${data.user.facePhoto}` : undefined
      };

      setCurrentUser(userObj);
      localStorage.setItem('peerstack_user', JSON.stringify(userObj));
      await refreshData();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend server' };
    }
  };

  const uploadFacePhoto = async (userId: string, file: File): Promise<{ success: boolean; error?: string }> => {
    try {
      const formData = new FormData();
      formData.append('facePhoto', file);

      const response = await fetch(`${API_URL}/users/${userId}/face-photo`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Upload failed' };
      }

      if (currentUser && currentUser.id === userId) {
        const updatedUser = {
          ...currentUser,
          facePhoto: data.user.facePhoto ? `${BACKEND_URL}${data.user.facePhoto}` : undefined
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('peerstack_user', JSON.stringify(updatedUser));
      }

      await refreshData();
      return { success: true };
    } catch (err: any) {
      console.error('Face photo upload error:', err);
      return { success: false, error: 'Connection error to backend server' };
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Password change failed' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend' };
    }
  };

  const forgotPassword = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Password reset request failed' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend' };
    }
  };

  const resetPassword = async (resetTokenVal: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetTokenVal, newPassword })
      });
      const data = await response.json();
      if (!response.ok) {
        return { success: false, error: data.error || 'Password reset failed' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: 'Connection error to backend' };
    }
  };

  // Course (Subject) operations
  const addSubject = async (subData: { name: string; code: string; description?: string; lessonCount?: number }) => {
    try {
      await fetch(`${API_URL}/teacher/courses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(subData)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateSubject = async (subject: Subject) => {
    try {
      await fetch(`${API_URL}/teacher/courses/${subject.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: subject.name,
          code: subject.code,
          lessonCount: subject.lessonCount,
          status: subject.status === 'active' ? 'ACTIVE' : 'INACTIVE'
        })
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSubject = async (id: string) => {
    try {
      await fetch(`${API_URL}/teacher/courses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const addStudent = async (studentData: { name: string; email: string; studentId: string; enrolledSubjects?: string[]; avatar?: string }) => {
    try {
      await fetch(`${API_URL}/teacher/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(studentData)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateStudent = async (student: Student) => {
    try {
      await fetch(`${API_URL}/teacher/students/${student.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(student)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteStudent = async (id: string) => {
    try {
      await fetch(`${API_URL}/teacher/students/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Cohort operations
  const addCohort = async (cohortData: { name: string; description?: string; startDate?: string; endDate?: string }) => {
    try {
      await fetch(`${API_URL}/teacher/cohorts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cohortData)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateCohort = async (id: string, cohortData: any) => {
    try {
      await fetch(`${API_URL}/teacher/cohorts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cohortData)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteCohort = async (id: string) => {
    try {
      await fetch(`${API_URL}/teacher/cohorts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const addStudentToCohort = async (cohortId: string, studentId: string) => {
    try {
      await fetch(`${API_URL}/teacher/cohorts/${cohortId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ studentId })
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const removeStudentFromCohort = async (cohortId: string, studentId: string) => {
    try {
      await fetch(`${API_URL}/teacher/cohorts/${cohortId}/members/${studentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  // Exam Operations
  const addExam = async (examData: { title: string; maxScore: number; date: string; subjectId: string }) => {
    try {
      await fetch(`${API_URL}/teacher/exams`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(examData)
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteExam = async (id: string) => {
    try {
      await fetch(`${API_URL}/teacher/exams/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const enterGrade = async (studentId: string, examId: string, score: number) => {
    try {
      await fetch(`${API_URL}/teacher/grades`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ studentId, examId, score })
      });
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <LmsContext.Provider
      value={{
        currentUser,
        token,
        students,
        subjects,
        cohorts,
        exams,
        grades,
        activities,
        loading,
        login,
        loginWithFace,
        registerUser,
        logout,
        updateProfile,
        changePassword,
        forgotPassword,
        resetPassword,
        addSubject,
        updateSubject,
        deleteSubject,
        addStudent,
        updateStudent,
        deleteStudent,
        addCohort,
        updateCohort,
        deleteCohort,
        addStudentToCohort,
        removeStudentFromCohort,
        addExam,
        deleteExam,
        enterGrade,
        uploadFacePhoto,
        refreshData
      }}
    >
      {children}
    </LmsContext.Provider>
  );
};

export const useLms = () => {
  const context = useContext(LmsContext);
  if (context === undefined) {
    throw new Error('useLms must be used within a LmsProvider');
  }
  return context;
};
