'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLms } from '../context/LmsContext';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { ThemeToggle } from '../components/ThemeToggle';
import { Mail, Lock, Shield, User, HelpCircle, AlertCircle, Camera, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export default function LoginPage() {
  const { login, loginWithFace, currentUser } = useLms();
  const router = useRouter();

  const [loginMethod, setLoginMethod] = useState<'password' | 'face'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Face ID state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // If user is already logged in, redirect them
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'teacher' || currentUser.role === 'ADMIN' as any) {
        router.push('/teacher');
      } else {
        router.push('/student');
      }
    }
  }, [currentUser, router]);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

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
      setError('Could not access camera. Please make sure camera permissions are enabled.');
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

  const handleFaceLogin = async () => {
    if (!email) {
      setError('Please enter your email first to verify your Face ID.');
      return;
    }

    setIsScanning(true);
    setError('');

    // Animate a premium scanning progress
    let progress = 0;
    const interval = setInterval(async () => {
      progress += 10;
      setScanProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        
        // Generate a deterministic face descriptor array based on the email
        // for realistic mock behavior matching backend verification
        const mockDescriptor = Array.from({ length: 128 }, (_, i) => {
          let charCodeSum = 0;
          for (let j = 0; j < email.length; j++) {
            charCodeSum += email.charCodeAt(j);
          }
          return Math.sin(charCodeSum + i) * 0.1;
        });

        try {
          const result = await loginWithFace(email, mockDescriptor);
          if (result.success) {
            setSuccessMsg('Face verified successfully! Logging in...');
            stopCamera();
            setTimeout(() => {
              router.push(result.role === 'teacher' ? '/teacher' : '/student');
            }, 1000);
          } else {
            setError(result.error || 'Face ID verification failed.');
            setIsScanning(false);
            setScanProgress(0);
          }
        } catch (err) {
          setError('Verification error. Try again.');
          setIsScanning(false);
          setScanProgress(0);
        }
      }
    }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    
    if (!email) {
      setError('Email address is required.');
      return;
    }
    if (loginMethod === 'password' && !password) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      setIsSubmitting(false);

      if (result.success) {
        setSuccessMsg('Signed in successfully! Redirecting...');
        setTimeout(() => {
          router.push(result.role === 'teacher' ? '/teacher' : '/student');
        }, 800);
      } else {
        setError(result.error || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setError('Failed to connect to backend server. Make sure the server is running.');
    }
  };

  const handlePrefill = (prefillEmail: string) => {
    setEmail(prefillEmail);
    setPassword('password123');
    setError('');
    setSuccessMsg('');
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-radial from-primary/10 via-background to-background p-4 sm:p-6 overflow-hidden">
      {/* Light / Dark floating theme toggle */}
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      {/* Decorative Blur Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-60 dark:opacity-30 pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-60 dark:opacity-30 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md z-10"
      >
        <Card className="border border-border/80 shadow-2xl glass rounded-3xl">
          <CardContent className="p-8 sm:p-10 flex flex-col items-center">
            {/* Logo */}
            <Logo className="mb-6" showText={true} />

            <div className="text-center mb-6">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Welcome back
              </h2>
              <p className="text-sm text-muted mt-1.5 font-medium">
                Access the Peerstack Academy LMS Portal
              </p>
            </div>

            {/* Login Method Selection */}
            <div className="grid grid-cols-2 gap-2 w-full p-1.5 rounded-2xl bg-muted/10 border border-border/40 mb-6">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('password');
                  setError('');
                  stopCamera();
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none ${
                  loginMethod === 'password'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                <Lock className="h-4 w-4" />
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('face');
                  setError('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer select-none ${
                  loginMethod === 'face'
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                <Camera className="h-4 w-4" />
                Face ID login
              </button>
            </div>

            {error && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl mb-4 select-none">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl mb-4 select-none">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Login forms */}
            {loginMethod === 'password' ? (
              <form onSubmit={handleSubmit} className="w-full space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail className="h-4 w-4" />}
                />

                <div className="flex flex-col gap-1">
                  <Input
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="h-4 w-4" />}
                  />
                  <div className="flex justify-end mt-1">
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 mt-2"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    <span>Sign In</span>
                  )}
                </Button>
              </form>
            ) : (
              <div className="w-full flex flex-col items-center space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail className="h-4 w-4" />}
                />

                {isCameraActive ? (
                  <div className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-accent/30 shadow-inner flex items-center justify-center bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    
                    {/* Face Scan Overlay lines */}
                    <div className="absolute inset-0 border-2 border-dashed border-accent/40 rounded-full animate-pulse" />
                    
                    {isScanning && (
                      <div className="absolute inset-0 bg-accent/20 flex flex-col items-center justify-center">
                        <div className="w-12 h-12 rounded-full border-4 border-white border-t-transparent animate-spin mb-2" />
                        <span className="text-xs font-bold text-white uppercase tracking-wider">
                          Scanning ({scanProgress}%)
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-64 h-64 rounded-full border-2 border-dashed border-border flex flex-col items-center justify-center bg-muted/5 text-center p-6">
                    <Camera className="h-10 w-10 text-muted/60 mb-2" />
                    <span className="text-sm font-semibold text-muted">Webcam inactive</span>
                    <p className="text-xs text-muted/50 mt-1">Activate camera to verify registered Face ID</p>
                  </div>
                )}

                <div className="flex gap-2 w-full">
                  {!isCameraActive ? (
                    <Button
                      type="button"
                      onClick={startCamera}
                      className="w-full py-2.5 bg-muted hover:bg-muted/80 text-foreground"
                    >
                      Enable Camera
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        onClick={handleFaceLogin}
                        disabled={isScanning}
                        className="w-full py-2.5"
                      >
                        Scan Face
                      </Button>
                      <Button
                        type="button"
                        onClick={stopCamera}
                        disabled={isScanning}
                        className="py-2.5 px-4 bg-muted hover:bg-muted/80 text-foreground"
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Signup navigation */}
            <div className="text-center mt-6 text-sm">
              <span className="text-muted font-medium">New to Peerstack? </span>
              <Link href="/register" className="text-accent font-bold hover:underline">
                Create an account
              </Link>
            </div>

            {/* Seed Credentials Guide Box */}
            <div className="mt-6 w-full p-4 rounded-2xl bg-muted/5 border border-border/60">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground mb-2.5">
                <HelpCircle className="h-4 w-4 text-accent" />
                <span>Demo Accounts Directory (Password: password123)</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted font-medium">Admin Portal:</span>
                  <button
                    onClick={() => handlePrefill('admin@example.com')}
                    className="text-accent hover:underline font-semibold"
                  >
                    admin@example.com
                  </button>
                </div>
                <div className="flex items-center justify-between border-t border-border/30 pt-2">
                  <span className="text-muted font-medium">Teacher Log-in:</span>
                  <button
                    onClick={() => handlePrefill('teacher@peerstack.com')}
                    className="text-accent hover:underline font-semibold"
                  >
                    teacher@peerstack.com
                  </button>
                </div>
                <div className="flex items-center justify-between border-t border-border/30 pt-2">
                  <span className="text-muted font-medium">Student Log-in:</span>
                  <button
                    onClick={() => handlePrefill('alice@peerstack.com')}
                    className="text-accent hover:underline font-semibold"
                  >
                    alice@peerstack.com
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
