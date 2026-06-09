'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLms } from '../../context/LmsContext';
import { Logo } from '../../components/Logo';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';
import { ThemeToggle } from '../../components/ThemeToggle';
import { Lock, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ResetPasswordPage() {
  const { resetPassword } = useLms();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Invalid reset link. Token is missing.');
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!token) {
      setError('Cannot reset password without a valid token.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await resetPassword(token, newPassword);
      setIsSubmitting(false);

      if (result.success) {
        setSuccess('Your password has been successfully reset.');
        setTimeout(() => {
          router.push('/');
        }, 1500);
      } else {
        setError(result.error || 'Failed to reset password.');
      }
    } catch (err) {
      setIsSubmitting(false);
      setError('An error occurred. Make sure your server is running.');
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
        className="w-full max-w-md z-10"
      >
        <Card className="border border-border/80 shadow-2xl glass rounded-3xl">
          <CardContent className="p-8 flex flex-col">
            <Logo className="mb-6 self-center" showText={true} />

            <div className="text-center mb-6">
              <h2 className="font-display text-xl font-bold text-foreground">
                Set New Password
              </h2>
              <p className="text-xs text-muted mt-1.5 font-medium">
                Enter your new password below to finalize recovery
              </p>
            </div>

            {error && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-error bg-error/10 border border-error/20 p-3 rounded-xl mb-4 select-none">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="w-full flex items-center gap-2 text-xs font-semibold text-success bg-success/10 border border-success/20 p-3 rounded-xl mb-4 select-none">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                icon={<Lock className="h-4 w-4" />}
              />

              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                icon={<Lock className="h-4 w-4" />}
              />

              <Button
                type="submit"
                disabled={isSubmitting || !token}
                className="w-full py-3"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2 justify-center">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Resetting password...</span>
                  </div>
                ) : (
                  <span>Reset Password</span>
                )}
              </Button>
            </form>

            <Link
              href="/"
              className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-muted hover:text-foreground transition-colors self-center"
            >
              <span>Return to Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
