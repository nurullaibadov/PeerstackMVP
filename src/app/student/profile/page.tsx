'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Card, CardContent, CardHeader } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { User, Mail, Link as LinkIcon, Fingerprint, CheckCircle2, ShieldAlert, Camera, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StudentProfile() {
  const { currentUser, updateProfile, changePassword } = useLms();

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  
  // File photo states
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(currentUser?.avatar || '');

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Face ID state
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setProfilePreview(currentUser.avatar || '');
    }
  }, [currentUser]);

  // Clean up camera
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  if (!currentUser) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePhoto(file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const startCamera = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 300, height: 300 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err) {
      setError('Could not access camera for Face ID registration.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setIsScanning(false);
    setScanProgress(0);
  };

  const registerFaceId = () => {
    setIsScanning(true);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setScanProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        
        // Generate a 128-float face descriptor array
        const mockDescriptor = Array.from({ length: 128 }, (_, i) => {
          let charCodeSum = 0;
          for (let j = 0; j < email.length; j++) {
            charCodeSum += email.charCodeAt(j);
          }
          return Math.sin(charCodeSum + i) * 0.1;
        });

        setFaceDescriptor(mockDescriptor);
        stopCamera();
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setIsSubmitting(true);

    if (!name.trim()) {
      setError('Name cannot be empty.');
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);

    if (profilePhoto) {
      formData.append('profilePhoto', profilePhoto);
    }

    if (faceDescriptor) {
      formData.append('faceDescriptor', JSON.stringify(faceDescriptor));
    }

    try {
      const result = await updateProfile(formData);
      setIsSubmitting(false);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(result.error || 'Profile update failed.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setError('Connection to backend server failed.');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess(false);

    if (!currentPassword || !newPassword) {
      setPasswordError('Both current password and new password are required.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    try {
      const result = await changePassword(currentPassword, newPassword);
      if (result.success) {
        setPasswordSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordSuccess(false), 3000);
      } else {
        setPasswordError(result.error || 'Password update failed.');
      }
    } catch (err) {
      setPasswordError('Failed to change password. Make sure the server is running.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Title */}
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          My Account Profile
        </h1>
        <p className="text-muted text-sm font-medium">
          Manage your personal details, profile image, password credentials, and Face ID scanning keys.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Personal Details Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="font-display text-base font-bold text-foreground">
              Edit Personal Profile
            </h3>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Profile Photo upload */}
              <div className="flex flex-col sm:flex-row items-center gap-5 bg-muted/5 border border-border p-5 rounded-2xl">
                {profilePreview ? (
                  <img
                    src={profilePreview}
                    alt={name}
                    className="h-20 w-20 rounded-full object-cover border-2 border-accent"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-muted">
                    <Upload className="h-6 w-6" />
                  </div>
                )}
                <div className="flex-1 w-full space-y-2">
                  <span className="text-xs font-bold text-foreground block">Profile Photo</span>
                  <span className="text-[10px] text-muted font-medium block">Upload a direct image file for your student profile avatar</span>
                  <label className="flex items-center justify-center px-4 py-2 border border-border hover:border-muted rounded-xl bg-card cursor-pointer text-xs font-bold text-muted hover:text-foreground transition-all duration-200">
                    <span>Choose Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  icon={<User className="h-4 w-4" />}
                />
                <Input
                  label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail className="h-4 w-4" />}
                />
              </div>

              {/* Read-only Student ID */}
              <Input
                label="Student ID (View Only)"
                value={currentUser.studentId || 'N/A'}
                disabled
                icon={<Fingerprint className="h-4 w-4" />}
                className="opacity-60 bg-muted/5 select-none"
              />

              <div className="border-t border-border/40 pt-4 flex flex-col gap-3">
                <label className="text-xs font-semibold tracking-wider text-muted uppercase">Face ID Verification Status</label>
                <div className="flex items-center gap-3">
                  {!isCameraActive ? (
                    <Button
                      type="button"
                      onClick={startCamera}
                      className="py-2.5 bg-muted hover:bg-muted/80 text-foreground text-xs flex items-center gap-2"
                    >
                      <Camera className="h-4 w-4" />
                      Configure / Update Face ID
                    </Button>
                  ) : (
                    <div className="flex flex-col items-center gap-3 bg-muted/5 p-4 rounded-2xl border border-border/60">
                      <div className="relative w-32 h-32 rounded-full overflow-hidden border-2 border-accent">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                        {isScanning && (
                          <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
                            <span className="text-xs font-bold text-white uppercase">{scanProgress}%</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={registerFaceId}
                          disabled={isScanning}
                          className="px-4 py-2 bg-accent hover:bg-accent/80 text-white rounded-xl text-xs font-bold"
                        >
                          Scan Features
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          disabled={isScanning}
                          className="px-3 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-xl text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Error / Success Alerts */}
              {error && (
                <div className="flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3.5 rounded-xl select-none">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <AnimatePresence>
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 text-xs font-semibold text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl select-none"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Your student profile details have been updated successfully!</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-end pt-4 border-t border-border/60">
                <Button type="submit" disabled={isSubmitting}>Save Profile Changes</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Change Password Card */}
        <Card className="h-fit">
          <CardHeader>
            <h3 className="font-display text-base font-bold text-foreground">
              Security & Credentials
            </h3>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {passwordError && (
                <div className="flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl select-none">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {passwordSuccess && (
                <div className="flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl select-none">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Password changed successfully!</span>
                </div>
              )}

              <Button type="submit" className="w-full py-2.5 mt-2">
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
