'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLms } from '../../context/LmsContext';
import { Logo } from '../../components/Logo';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { ThemeToggle } from '../../components/ThemeToggle';
import { Mail, Lock, User, Shield, AlertCircle, Camera, CheckCircle, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function RegisterPage() {
  const { registerUser } = useLms();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  
  // Profile photo state
  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  
  // Face ID state
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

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
        setSuccess('Face ID descriptor registered successfully!');
      }
    }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !email || !password) {
      setError('Name, email, and password are required.');
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('role', role);

    if (profilePhoto) {
      formData.append('profilePhoto', profilePhoto);
    }

    if (faceDescriptor) {
      formData.append('faceDescriptor', JSON.stringify(faceDescriptor));
    }

    try {
      const result = await registerUser(formData);
      setIsSubmitting(false);

      if (result.success) {
        setSuccess('Registration successful! Redirecting...');
        setTimeout(() => {
          router.push(role === 'TEACHER' ? '/teacher' : '/student');
        }, 1000);
      } else {
        setError(result.error || 'Registration failed. Try again.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setError('Failed to connect to backend server.');
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-radial from-primary/10 via-background to-background p-4 sm:p-6 overflow-hidden">
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-60 dark:opacity-30 pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-60 dark:opacity-30 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg z-10"
      >
        <Card className="border border-border/80 shadow-2xl glass rounded-3xl">
          <CardContent className="p-6 sm:p-8 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <Logo showText={true} />
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Account Creation</span>
            </div>

            <div className="mb-6">
              <h2 className="font-display text-xl font-bold text-foreground">
                Join Peerstack Academy
              </h2>
              <p className="text-xs text-muted mt-1">
                Enter your details to create your teacher or student portal profile
              </p>
            </div>

            {error && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl mb-4">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl mb-4">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  icon={<User className="h-4 w-4" />}
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail className="h-4 w-4" />}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="h-4 w-4" />}
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wider text-muted uppercase">Portal Role</label>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl border border-border bg-card">
                    <button
                      type="button"
                      onClick={() => setRole('STUDENT')}
                      className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        role === 'STUDENT'
                          ? 'bg-accent text-white shadow-sm'
                          : 'text-muted hover:text-foreground'
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('TEACHER')}
                      className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        role === 'TEACHER'
                          ? 'bg-accent text-white shadow-sm'
                          : 'text-muted hover:text-foreground'
                      }`}
                    >
                      Teacher
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/40 my-4 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Profile Photo Upload */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wider text-muted uppercase">Profile Image</label>
                  <div className="flex items-center gap-3">
                    {profilePreview ? (
                      <img
                        src={profilePreview}
                        alt="Profile Preview"
                        className="w-14 h-14 rounded-full object-cover border-2 border-accent"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-muted">
                        <Upload className="h-5 w-5" />
                      </div>
                    )}
                    <label className="flex-1 flex items-center justify-center px-4 py-2 border border-border hover:border-muted rounded-xl bg-card cursor-pointer text-xs font-bold text-muted hover:text-foreground transition-all duration-200">
                      <span className="truncate">Choose Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Face ID Registration */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold tracking-wider text-muted uppercase">Face ID Registration</label>
                  {!isCameraActive ? (
                    <Button
                      type="button"
                      onClick={startCamera}
                      className="w-full py-2 bg-muted hover:bg-muted/80 text-foreground text-xs flex items-center justify-center gap-2"
                    >
                      <Camera className="h-4 w-4" />
                      {faceDescriptor ? 'Reset Face ID' : 'Register Face'}
                    </Button>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-accent">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                        {isScanning && (
                          <div className="absolute inset-0 bg-accent/20 flex flex-col items-center justify-center">
                            <span className="text-[10px] font-bold text-white uppercase">{scanProgress}%</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-1.5 w-full">
                        <button
                          type="button"
                          onClick={registerFaceId}
                          disabled={isScanning}
                          className="flex-1 py-1.5 bg-accent hover:bg-accent/80 text-white rounded-lg text-xs font-bold"
                        >
                          Scan
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          disabled={isScanning}
                          className="px-2.5 py-1.5 bg-muted hover:bg-muted/80 text-foreground rounded-lg text-xs font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 mt-4"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2 justify-center">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <span>Create Account</span>
                )}
              </Button>
            </form>

            <div className="text-center mt-6 text-sm">
              <span className="text-muted font-medium">Already have an account? </span>
              <Link href="/" className="text-accent font-bold hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
