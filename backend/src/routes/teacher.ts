import { Router, Response } from 'express';
import prisma from '../config/db';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply teacher-only access check
router.use(authenticateToken);
router.use(authorizeRoles('TEACHER', 'ADMIN'));

// ==========================================
// 1. COURSE (SUBJECT) CRUD
// ==========================================

// Create course
router.post('/courses', async (req: AuthRequest, res: Response) => {
  try {
    const { name, code, description, lessonCount } = req.body;
    if (!name || !code) {
      return res.status(400).json({ error: 'Course name and code are required' });
    }

    const existingCourse = await prisma.subject.findUnique({ where: { code } });
    if (existingCourse) {
      return res.status(400).json({ error: 'Course with this code already exists' });
    }

    const course = await prisma.subject.create({
      data: {
        name,
        code,
        description: description || null,
        lessonCount: lessonCount ? parseInt(lessonCount) : 0,
        teacherId: req.user.id
      }
    });

    await prisma.activity.create({
      data: {
        text: `New course created: ${course.name} (${course.code})`,
        type: 'subject',
        userId: req.user.id
      }
    });

    return res.status(201).json({ message: 'Course created successfully', course });
  } catch (error: any) {
    console.error('Create course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all courses (created by this teacher)
router.get('/courses', async (req: AuthRequest, res: Response) => {
  try {
    const courses = await prisma.subject.findMany({
      where: req.user.role === 'ADMIN' ? {} : { teacherId: req.user.id },
      include: {
        teacher: {
          select: { name: true, email: true }
        },
        enrollments: {
          include: {
            student: { select: { id: true, name: true, email: true } }
          }
        }
      }
    });
    return res.status(200).json({ courses });
  } catch (error: any) {
    console.error('Get courses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update course
router.put('/courses/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, code, description, lessonCount, status } = req.body;

    const course = await prisma.subject.findUnique({ where: { id } });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Verify ownership
    if (req.user.role !== 'ADMIN' && course.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this course' });
    }

    const updated = await prisma.subject.update({
      where: { id },
      data: {
        name: name || undefined,
        code: code || undefined,
        description: description !== undefined ? description : undefined,
        lessonCount: lessonCount ? parseInt(lessonCount) : undefined,
        status: status || undefined
      }
    });

    await prisma.activity.create({
      data: {
        text: `Course updated: ${updated.name}`,
        type: 'subject',
        userId: req.user.id
      }
    });

    return res.status(200).json({ message: 'Course updated successfully', course: updated });
  } catch (error: any) {
    console.error('Update course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete course
router.delete('/courses/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const course = await prisma.subject.findUnique({ where: { id } });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Verify ownership
    if (req.user.role !== 'ADMIN' && course.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this course' });
    }

    await prisma.subject.delete({ where: { id } });

    await prisma.activity.create({
      data: {
        text: `Course deleted: ${course.name}`,
        type: 'subject',
        userId: req.user.id
      }
    });

    return res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error: any) {
    console.error('Delete course error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 2. COHORT CRUD
// ==========================================

// Create cohort
router.post('/cohorts', async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, startDate, endDate } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Cohort name is required' });
    }

    const cohort = await prisma.cohort.create({
      data: {
        name,
        description: description || null,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        teacherId: req.user.id
      }
    });

    await prisma.activity.create({
      data: {
        text: `New cohort created: ${cohort.name}`,
        type: 'cohort',
        userId: req.user.id
      }
    });

    return res.status(201).json({ message: 'Cohort created successfully', cohort });
  } catch (error: any) {
    console.error('Create cohort error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get cohorts (created by this teacher)
router.get('/cohorts', async (req: AuthRequest, res: Response) => {
  try {
    const cohorts = await prisma.cohort.findMany({
      where: req.user.role === 'ADMIN' ? {} : { teacherId: req.user.id },
      include: {
        teacher: { select: { name: true, email: true } },
        members: {
          include: {
            student: { select: { id: true, name: true, email: true, studentCode: true } }
          }
        }
      }
    });
    return res.status(200).json({ cohorts });
  } catch (error: any) {
    console.error('Get cohorts error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update cohort
router.put('/cohorts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, description, startDate, endDate, status } = req.body;

    const cohort = await prisma.cohort.findUnique({ where: { id } });
    if (!cohort) {
      return res.status(404).json({ error: 'Cohort not found' });
    }

    if (req.user.role !== 'ADMIN' && cohort.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this cohort' });
    }

    const updated = await prisma.cohort.update({
      where: { id },
      data: {
        name: name || undefined,
        description: description !== undefined ? description : undefined,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        status: status || undefined
      }
    });

    await prisma.activity.create({
      data: {
        text: `Cohort updated: ${updated.name}`,
        type: 'cohort',
        userId: req.user.id
      }
    });

    return res.status(200).json({ message: 'Cohort updated successfully', cohort: updated });
  } catch (error: any) {
    console.error('Update cohort error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete cohort
router.delete('/cohorts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const cohort = await prisma.cohort.findUnique({ where: { id } });
    if (!cohort) {
      return res.status(404).json({ error: 'Cohort not found' });
    }

    if (req.user.role !== 'ADMIN' && cohort.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this cohort' });
    }

    await prisma.cohort.delete({ where: { id } });

    await prisma.activity.create({
      data: {
        text: `Cohort deleted: ${cohort.name}`,
        type: 'cohort',
        userId: req.user.id
      }
    });

    return res.status(200).json({ message: 'Cohort deleted successfully' });
  } catch (error: any) {
    console.error('Delete cohort error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 3. COHORT MEMBERSHIP MANAGEMENT
// ==========================================

// Add student to cohort
router.post('/cohorts/:id/members', async (req: AuthRequest, res: Response) => {
  try {
    const cohortId = req.params.id as string;
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required' });
    }

    const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) {
      return res.status(404).json({ error: 'Cohort not found' });
    }

    const student = await prisma.user.findUnique({ where: { id: studentId } });
    if (!student || student.role !== 'STUDENT') {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Check if already a member
    const existing = await prisma.cohortMember.findUnique({
      where: {
        cohortId_studentId: { cohortId, studentId }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Student is already a member of this cohort' });
    }

    const membership = await prisma.cohortMember.create({
      data: { cohortId, studentId }
    });

    await prisma.activity.create({
      data: {
        text: `Assigned student ${student.name} to cohort ${cohort.name}`,
        type: 'student',
        userId: req.user.id
      }
    });

    return res.status(201).json({ message: 'Student added to cohort successfully', membership });
  } catch (error: any) {
    console.error('Add student to cohort error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove student from cohort
router.delete('/cohorts/:cohortId/members/:studentId', async (req: AuthRequest, res: Response) => {
  try {
    const cohortId = req.params.cohortId as string;
    const studentId = req.params.studentId as string;

    const membership = await prisma.cohortMember.findUnique({
      where: {
        cohortId_studentId: { cohortId, studentId }
      }
    });

    if (!membership) {
      return res.status(404).json({ error: 'Student is not a member of this cohort' });
    }

    await prisma.cohortMember.delete({
      where: {
        cohortId_studentId: { cohortId, studentId }
      }
    });

    return res.status(200).json({ message: 'Student removed from cohort successfully' });
  } catch (error: any) {
    console.error('Remove student from cohort error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 4. STUDENT USER DIRECTORY
// ==========================================

// Get all student users (to add to courses/cohorts)
router.get('/students', async (req: AuthRequest, res: Response) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        email: true,
        studentCode: true,
        avatar: true,
        createdAt: true
      }
    });
    return res.status(200).json({ students });
  } catch (error: any) {
    console.error('Get students directory error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Create student user
router.post('/students', async (req: AuthRequest, res: Response) => {
  try {
    const { name, email, studentId } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash('password123', 10);

    const student = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        role: 'STUDENT',
        passwordHash,
        studentCode: studentId || 'STU' + Math.floor(1000 + Math.random() * 9000),
      }
    });

    return res.status(201).json({ message: 'Student created successfully', student });
  } catch (error: any) {
    console.error('Create student error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update student user
router.put('/students/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { name, email, studentId } = req.body;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        name: name || undefined,
        email: email ? email.toLowerCase() : undefined,
        studentCode: studentId || undefined,
      }
    });

    return res.status(200).json({ message: 'Student updated successfully', student: updated });
  } catch (error: any) {
    console.error('Update student error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete student user
router.delete('/students/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'Student not found' });
    }

    await prisma.user.delete({ where: { id } });

    return res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error: any) {
    console.error('Delete student error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ==========================================
// 5. EXAM & GRADE MANAGEMENT
// ==========================================

// Create exam
router.post('/exams', async (req: AuthRequest, res: Response) => {
  try {
    const { title, maxScore, date, subjectId } = req.body;
    if (!title || !date || !subjectId) {
      return res.status(400).json({ error: 'Title, date, and subject ID are required' });
    }

    const exam = await prisma.exam.create({
      data: {
        title,
        maxScore: maxScore ? parseInt(maxScore) : 100,
        date: new Date(date),
        subjectId,
        teacherId: req.user.id
      }
    });

    return res.status(201).json({ message: 'Exam scheduled successfully', exam });
  } catch (error: any) {
    console.error('Create exam error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete exam
router.delete('/exams/:id', async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;

    const exam = await prisma.exam.findUnique({ where: { id } });
    if (!exam) {
      return res.status(404).json({ error: 'Exam not found' });
    }

    // Verify ownership
    if (req.user.role !== 'ADMIN' && exam.teacherId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: you do not own this exam' });
    }

    await prisma.exam.delete({ where: { id } });

    await prisma.activity.create({
      data: {
        text: `Exam deleted: ${exam.title}`,
        type: 'exam',
        userId: req.user.id
      }
    });

    return res.status(200).json({ message: 'Exam deleted successfully' });
  } catch (error: any) {
    console.error('Delete exam error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Enter / update grade for a student exam
router.post('/grades', async (req: AuthRequest, res: Response) => {
  try {
    const { score, studentId, examId } = req.body;
    if (score === undefined || !studentId || !examId) {
      return res.status(400).json({ error: 'Score, Student ID, and Exam ID are required' });
    }

    const exam = await prisma.exam.findUnique({ where: { id: examId } });
    if (!exam) return res.status(404).json({ error: 'Exam not found' });

    const status = score >= exam.maxScore * 0.6 ? 'PASS' : 'FAIL';

    // Upsert the grade
    const grade = await prisma.grade.upsert({
      where: {
        studentId_examId: { studentId, examId }
      },
      update: { score: parseFloat(score), status },
      create: {
        score: parseFloat(score),
        status,
        studentId,
        examId
      }
    });

    return res.status(200).json({ message: 'Grade recorded successfully', grade });
  } catch (error: any) {
    console.error('Enter grade error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch teacher dashboard statistics and recent activities
router.get('/dashboard-stats', async (req: AuthRequest, res: Response) => {
  try {
    const teacherId = req.user.id;

    const courseCount = await prisma.subject.count({
      where: req.user.role === 'ADMIN' ? {} : { teacherId }
    });

    const cohortCount = await prisma.cohort.count({
      where: req.user.role === 'ADMIN' ? {} : { teacherId }
    });

    const studentCount = await prisma.user.count({
      where: { role: 'STUDENT' }
    });

    const recentActivities = await prisma.activity.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    return res.status(200).json({
      stats: {
        courses: courseCount,
        cohorts: cohortCount,
        students: studentCount
      },
      activities: recentActivities
    });
  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
