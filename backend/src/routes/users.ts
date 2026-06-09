import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import prisma from '../config/db';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Multer storage configuration for face photos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'facePhoto-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (.jpg, .jpeg, .png, .webp) are allowed!'));
  }
});

// PATCH /api/users/:id/face-photo
router.patch(
  '/:id/face-photo',
  authenticateToken,
  upload.single('facePhoto'),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const r = req as any;

      // Authorization check: only admin or the student themselves can upload/update
      if (r.user.role !== 'ADMIN' && r.user.id !== id) {
        if (r.file) {
          fs.unlinkSync(r.file.path); // Delete uploaded file if unauthorized
        }
        return res.status(403).json({ error: 'You are not authorized to update this student\'s Face ID' });
      }

      if (!r.file) {
        return res.status(400).json({ error: 'Please upload a face photo file' });
      }

      const user = await prisma.user.findUnique({ where: { id: id as string } });
      if (!user) {
        fs.unlinkSync(r.file.path); // Delete uploaded file if user not found
        return res.status(404).json({ error: 'User not found' });
      }

      // Delete the old facePhoto from the filesystem if it exists
      if (user.facePhoto) {
        const oldFilePath = path.join(__dirname, '../../', user.facePhoto);
        if (fs.existsSync(oldFilePath)) {
          try {
            fs.unlinkSync(oldFilePath);
          } catch (err) {
            console.error('Failed to delete old face photo:', err);
          }
        }
      }

      const facePhotoUrl = `/uploads/${r.file.filename}`;

      // Update in database using Prisma
      const updatedUser = await prisma.user.update({
        where: { id: id as string },
        data: { facePhoto: facePhotoUrl }
      });

      // Log activity
      await prisma.activity.create({
        data: {
          text: `Face ID updated for student: ${updatedUser.name}`,
          type: 'settings',
          userId: updatedUser.id
        }
      });

      const { passwordHash: _, ...userWithoutPassword } = updatedUser as any;
      return res.status(200).json({
        message: 'Face ID photo uploaded successfully',
        user: userWithoutPassword
      });

    } catch (error: any) {
      console.error('Face photo upload error:', error);
      return res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }
);

// GET /api/users/:id/student-card
router.get('/:id/student-card', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const r = req as any;

    // Authorization check: student can only view their own card. Teacher/Admin can view any.
    if (r.user.role !== 'ADMIN' && r.user.role !== 'TEACHER' && r.user.id !== id) {
      return res.status(403).json({ error: 'You are not authorized to view this student card' });
    }

    const student = await prisma.user.findUnique({
      where: { id: id as string },
      include: {
        cohortMemberships: {
          include: {
            cohort: true
          }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const primaryMembership = (student as any).cohortMemberships?.[0];
    const cohortName = primaryMembership?.cohort?.name || 'No Cohort';
    
    // Format enrollment date as "Month Day, Year" or "YYYY-MM-DD"
    const rawEnrollmentDate = primaryMembership?.joinedAt || student.createdAt;
    const enrollmentDate = new Date(rawEnrollmentDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return res.status(200).json({
      name: student.name,
      studentCardID: student.studentCode || 'N/A',
      cohort: cohortName,
      enrollmentDate,
      profilePhoto: student.avatar || '',
      facePhoto: student.facePhoto || ''
    });

  } catch (error: any) {
    console.error('Get student card data error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
