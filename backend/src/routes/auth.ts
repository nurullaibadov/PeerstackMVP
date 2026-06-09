import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import prisma from '../config/db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Multer storage configuration for profile photos and face photos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// JWT secrets and SMTP configs
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_placeholder';
const SMTP_USER = process.env.SMTP_USER || '';
const SMTP_PASS = process.env.SMTP_PASS || '';

// Transporter configuration for Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS
  }
});

// Helper: Calculate Euclidean Distance between two face descriptors
function getEuclideanDistance(descriptor1: number[], descriptor2: number[]): number {
  if (descriptor1.length !== descriptor2.length) return 1.0;
  let sum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    sum += Math.pow(descriptor1[i] - descriptor2[i], 2);
  }
  return Math.sqrt(sum);
}

// 1. REGISTER
router.post('/register', upload.fields([
  { name: 'profilePhoto', maxCount: 1 },
  { name: 'facePhoto', maxCount: 1 }
]), async (req: Request, res: Response) => {
  try {
    const { name, email, role, password, faceDescriptor } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    let avatarUrl = '';
    if (files && files['profilePhoto']) {
      avatarUrl = `/uploads/${files['profilePhoto'][0].filename}`;
    }

    // Set a student code if role is student
    let studentCode: string | undefined;
    if (role === 'STUDENT') {
      studentCode = 'STU' + Math.floor(1000 + Math.random() * 9000);
    }

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        role: role || 'STUDENT',
        passwordHash,
        avatar: avatarUrl || null,
        faceDescriptor: faceDescriptor || null,
        studentCode: studentCode || null,
      }
    });

    // Create a default student record if STUDENT role
    if (user.role === 'STUDENT') {
      // Any student specific initialization logic can go here
    }

    // Log registration activity
    await prisma.activity.create({
      data: {
        text: `New user registered: ${user.name} (${user.role})`,
        type: 'settings',
        userId: user.id
      }
    });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    // Remove password hash from response
    const { passwordHash: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: userWithoutPassword
    });

  } catch (error: any) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// 2. LOGIN
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return res.status(200).json({
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });

  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. FACE ID LOGIN
router.post('/face-login', async (req: Request, res: Response) => {
  try {
    const { email, faceDescriptor } = req.body;

    if (!email || !faceDescriptor) {
      return res.status(400).json({ error: 'Email and face descriptor are required' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.faceDescriptor) {
      return res.status(400).json({ error: 'Face ID is not registered for this account' });
    }

    const savedDescriptor = JSON.parse(user.faceDescriptor);
    const inputDescriptor = typeof faceDescriptor === 'string' ? JSON.parse(faceDescriptor) : faceDescriptor;

    const distance = getEuclideanDistance(savedDescriptor, inputDescriptor);
    // 0.6 is typical threshold for face-api.js
    if (distance > 0.6) {
      return res.status(400).json({ error: 'Face verification failed' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return res.status(200).json({
      message: 'Face ID Login successful',
      token,
      user: userWithoutPassword
    });

  } catch (error: any) {
    console.error('Face Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 4. FORGOT PASSWORD
router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      // Don't leak registered status, but respond success to avoid scanning
      return res.status(200).json({ message: 'If that email is in our system, we sent a password reset link' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpiry: expiry
      }
    });

    const resetUrl = `http://localhost:3000/reset-password?token=${token}`;

    const mailOptions = {
      from: `"Peerstack Academy" <${SMTP_USER}>`,
      to: user.email,
      subject: 'Password Reset Request | Peerstack LMS',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; borderRadius: 12px;">
          <h2 style="color: #6366f1;">Reset Your Password</h2>
          <p>Hello ${user.name},</p>
          <p>You requested a password reset for your Peerstack Academy account. Click the button below to set a new password:</p>
          <div style="margin: 30px 0; text-align: center;">
            <a href="${resetUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
          </div>
          <p>If you did not request this, you can ignore this email. The link will expire in 1 hour.</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin-top: 30px;" />
          <p style="font-size: 12px; color: #64748b;">Peerstack Academy LMS | Security Notification</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({ message: 'If that email is in our system, we sent a password reset link' });

  } catch (error: any) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ error: 'Failed to send password reset email' });
  }
});

// 5. RESET PASSWORD
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date()
        }
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    return res.status(200).json({ message: 'Password has been reset successfully' });

  } catch (error: any) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 6. GET CURRENT USER PROFILE
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const { passwordHash: _, ...userWithoutPassword } = req.user;
  return res.status(200).json({ user: userWithoutPassword });
});

// 7. UPDATE PROFILE
router.put('/profile', authenticateToken, upload.single('profilePhoto'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { name, email, faceDescriptor } = req.body;

    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name;
    if (email) dataToUpdate.email = email.toLowerCase();
    if (faceDescriptor) dataToUpdate.faceDescriptor = faceDescriptor;

    if (req.file) {
      dataToUpdate.avatar = `/uploads/${req.file.filename}`;
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: dataToUpdate
    });

    const { passwordHash: _, ...userWithoutPassword } = updatedUser;
    return res.status(200).json({
      message: 'Profile updated successfully',
      user: userWithoutPassword
    });

  } catch (error: any) {
    console.error('Update profile error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 8. CHANGE PASSWORD
router.post('/change-password', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    return res.status(200).json({ message: 'Password changed successfully' });

  } catch (error: any) {
    console.error('Change password error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
