import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Delete all existing data in reverse order of relations
  await prisma.activity.deleteMany({});
  await prisma.grade.deleteMany({});
  await prisma.exam.deleteMany({});
  await prisma.enrollment.deleteMany({});
  await prisma.cohortMember.deleteMany({});
  await prisma.cohortSubject.deleteMany({});
  await prisma.cohort.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultPasswordHash = await bcrypt.hash('password123', 10);

  // 2. Seed Users
  const admin = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@example.com',
      role: 'ADMIN',
      passwordHash: defaultPasswordHash,
    }
  });

  const teacher = await prisma.user.create({
    data: {
      name: 'Jane Doe',
      email: 'teacher@peerstack.com',
      role: 'TEACHER',
      passwordHash: defaultPasswordHash,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    }
  });

  const studentAlice = await prisma.user.create({
    data: {
      name: 'Alice Smith',
      email: 'alice@peerstack.com',
      role: 'STUDENT',
      passwordHash: defaultPasswordHash,
      studentCode: 'STU001',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    }
  });

  const studentBob = await prisma.user.create({
    data: {
      name: 'Bob Jones',
      email: 'bob@peerstack.com',
      role: 'STUDENT',
      passwordHash: defaultPasswordHash,
      studentCode: 'STU002',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    }
  });

  const studentCharlie = await prisma.user.create({
    data: {
      name: 'Charlie Brown',
      email: 'charlie@peerstack.com',
      role: 'STUDENT',
      passwordHash: defaultPasswordHash,
      studentCode: 'STU003',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    }
  });

  console.log('✅ Users seeded successfully!');

  // 3. Seed Subjects (Courses)
  const math = await prisma.subject.create({
    data: {
      name: 'Mathematics',
      code: 'MATH101',
      description: 'Calculus, algebra, and advanced problem solving.',
      lessonCount: 24,
      status: 'ACTIVE',
      teacherId: teacher.id
    }
  });

  const science = await prisma.subject.create({
    data: {
      name: 'Science',
      code: 'SCI102',
      description: 'Introductory physics, chemistry, and biology.',
      lessonCount: 18,
      status: 'ACTIVE',
      teacherId: teacher.id
    }
  });

  const computerScience = await prisma.subject.create({
    data: {
      name: 'Computer Science',
      code: 'CS104',
      description: 'Algorithms, data structures, and web development.',
      lessonCount: 30,
      status: 'ACTIVE',
      teacherId: teacher.id
    }
  });

  console.log('✅ Subjects seeded successfully!');

  // 4. Seed Enrollments
  await prisma.enrollment.createMany({
    data: [
      { studentId: studentAlice.id, subjectId: math.id },
      { studentId: studentAlice.id, subjectId: science.id },
      { studentId: studentAlice.id, subjectId: computerScience.id },
      { studentId: studentBob.id, subjectId: math.id },
      { studentId: studentBob.id, subjectId: computerScience.id },
      { studentId: studentCharlie.id, subjectId: science.id },
      { studentId: studentCharlie.id, subjectId: computerScience.id },
    ]
  });

  console.log('✅ Enrollments seeded successfully!');

  // 5. Seed Cohorts
  const cohortA = await prisma.cohort.create({
    data: {
      name: 'Cohort Alpha',
      description: 'Advanced learning path for computer science.',
      startDate: new Date('2026-05-01'),
      endDate: new Date('2026-12-01'),
      teacherId: teacher.id
    }
  });

  const cohortB = await prisma.cohort.create({
    data: {
      name: 'Cohort Beta',
      description: 'Foundation course for standard subjects.',
      startDate: new Date('2026-05-01'),
      endDate: new Date('2026-12-01'),
      teacherId: teacher.id
    }
  });

  // Cohort memberships
  await prisma.cohortMember.createMany({
    data: [
      { cohortId: cohortA.id, studentId: studentAlice.id },
      { cohortId: cohortA.id, studentId: studentBob.id },
      { cohortId: cohortB.id, studentId: studentCharlie.id },
    ]
  });

  console.log('✅ Cohorts & Members seeded successfully!');

  // 6. Seed Exams
  const mathMidterm = await prisma.exam.create({
    data: {
      title: 'Mathematics Midterm Exam',
      maxScore: 100,
      date: new Date('2026-05-10'),
      subjectId: math.id,
      teacherId: teacher.id
    }
  });

  const csChallenge = await prisma.exam.create({
    data: {
      title: 'CS Coding Challenge',
      maxScore: 100,
      date: new Date('2026-05-22'),
      subjectId: computerScience.id,
      teacherId: teacher.id
    }
  });

  const scienceQuiz = await prisma.exam.create({
    data: {
      title: 'Science Physics Quiz',
      maxScore: 50,
      date: new Date('2026-05-14'),
      subjectId: science.id,
      teacherId: teacher.id
    }
  });

  console.log('✅ Exams seeded successfully!');

  // 7. Seed Grades
  await prisma.grade.createMany({
    data: [
      { studentId: studentAlice.id, examId: mathMidterm.id, score: 85, status: 'PASS' },
      { studentId: studentAlice.id, examId: csChallenge.id, score: 98, status: 'PASS' },
      { studentId: studentAlice.id, examId: scienceQuiz.id, score: 42, status: 'PASS' },
      
      { studentId: studentBob.id, examId: mathMidterm.id, score: 72, status: 'PASS' },
      { studentId: studentBob.id, examId: csChallenge.id, score: 88, status: 'PASS' },
      
      { studentId: studentCharlie.id, examId: csChallenge.id, score: 55, status: 'FAIL' },
      { studentId: studentCharlie.id, examId: scienceQuiz.id, score: 28, status: 'FAIL' },
    ]
  });

  console.log('✅ Grades seeded successfully!');

  // 8. Seed Activities
  await prisma.activity.createMany({
    data: [
      { text: 'Grade entered for Alice Smith in CS Coding Challenge: 98/100', type: 'grade', createdAt: new Date() },
      { text: 'New exam scheduled: CS Coding Challenge for Computer Science', type: 'exam', createdAt: new Date(Date.now() - 3600000) },
      { text: 'Student Bob Jones assigned to Cohort Alpha', type: 'student', createdAt: new Date(Date.now() - 7200000) },
    ]
  });

  console.log('✅ Recent Activities seeded successfully!');
  console.log('🎉 Database seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
