import { Router, Response } from 'express';
import prisma from '../config/db';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply student-only or general authenticated access
router.use(authenticateToken);

// ==========================================
// 1. SUBJECTS (COURSES) ENROLLMENT & VIEW
// ==========================================

// Enroll in a course
router.post('/courses/enroll', async (req: AuthRequest, res: Response) => {
  try {
    const { subjectId } = req.body;
    const studentId = req.user.id;

    if (!subjectId) {
      return res.status(400).json({ error: 'Subject ID is required' });
    }

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        studentId_subjectId: { studentId, subjectId }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    const enrollment = await prisma.enrollment.create({
      data: { studentId, subjectId }
    });

    await prisma.activity.create({
      data: {
        text: `Student ${req.user.name} enrolled in course ${subject.name}`,
        type: 'student',
        userId: studentId
      }
    });

    return res.status(201).json({ message: 'Enrolled successfully', enrollment });
  } catch (error: any) {
    console.error('Course enrollment error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// View enrolled courses (subjects)
router.get('/courses', async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user.id;
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      include: {
        subject: {
          include: {
            teacher: { select: { name: true, email: true } }
          }
        }
      }
    });

    const courses = enrollments.map(e => e.subject);
    return res.status(200).json({ courses });
  } catch (error: any) {
    console.error('Get enrolled courses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// View all available courses (for student to discover and self-enroll)
router.get('/courses/discover', async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user.id;

    // Get all subjects
    const subjects = await prisma.subject.findMany({
      include: {
        teacher: { select: { name: true, email: true } },
        enrollments: {
          where: { studentId }
        }
      }
    });

    // Map to include enrollment status
    const result = subjects.map(sub => ({
      ...sub,
      isEnrolled: sub.enrollments.length > 0
    }));

    return res.status(200).json({ courses: result });
  } catch (error: any) {
    console.error('Discover courses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 2. COHORTS VIEW
// ==========================================

// Get my cohorts
router.get('/cohorts', async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user.id;
    const memberships = await prisma.cohortMember.findMany({
      where: { studentId },
      include: {
        cohort: {
          include: {
            teacher: { select: { name: true, email: true } }
          }
        }
      }
    });

    const cohorts = memberships.map(m => m.cohort);
    return res.status(200).json({ cohorts });
  } catch (error: any) {
    console.error('Get my cohorts error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 3. EXAMS & GRADES VIEW
// ==========================================

// Get grades for the current student
router.get('/grades', async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user.id;
    const grades = await prisma.grade.findMany({
      where: { studentId },
      include: {
        exam: {
          include: {
            subject: true
          }
        }
      }
    });

    return res.status(200).json({ grades });
  } catch (error: any) {
    console.error('Get grades error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get upcoming exams for enrolled subjects
router.get('/exams/upcoming', async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user.id;

    // Get subject ids student is enrolled in
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId },
      select: { subjectId: true }
    });
    const subjectIds = enrollments.map(e => e.subjectId);

    // Get upcoming exams for those subjects
    const exams = await prisma.exam.findMany({
      where: {
        subjectId: { in: subjectIds },
        date: { gt: new Date() }
      },
      include: {
        subject: true
      },
      orderBy: { date: 'asc' }
    });

    return res.status(200).json({ exams });
  } catch (error: any) {
    console.error('Get upcoming exams error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 4. LEADERBOARD
// ==========================================

// Get student leaderboard (based on cumulative exam scores)
router.get('/leaderboard', async (req: AuthRequest, res: Response) => {
  try {
    // Fetch all students and their grades
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        email: true,
        studentCode: true,
        avatar: true,
        grades: {
          select: {
            score: true
          }
        }
      }
    });

    // Calculate total points
    const leaderboard = students.map(student => {
      const totalPoints = student.grades.reduce((sum, g) => sum + g.score, 0);
      return {
        id: student.id,
        name: student.name,
        email: student.email,
        studentCode: student.studentCode,
        avatar: student.avatar,
        totalPoints
      };
    });

    // Sort descending
    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);

    return res.status(200).json({ leaderboard });
  } catch (error: any) {
    console.error('Get leaderboard error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
