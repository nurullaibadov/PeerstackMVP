'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLms } from '../../../context/LmsContext';
import { Button } from '../../../components/ui/Button';
import { Card, CardContent } from '../../../components/ui/Card';
import { ArrowLeft, Download, ShieldCheck, Printer, Calendar, Award, Fingerprint } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface StudentCardData {
  name: string;
  studentCardID: string;
  cohort: string;
  enrollmentDate: string;
  profilePhoto: string;
  facePhoto: string;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || `${BACKEND_URL}/api`;

export default function StudentCardPage() {
  const { currentUser, token } = useLms();
  const [cardData, setCardData] = useState<StudentCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCardData = async () => {
      if (!currentUser || !token) return;
      try {
        const response = await fetch(`${API_URL}/users/${currentUser.id}/student-card`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setCardData(data);
        } else {
          setError(data.error || 'Failed to fetch student card.');
        }
      } catch (err) {
        setError('Failed to connect to backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchCardData();
  }, [currentUser, token]);

  const downloadPdf = async () => {
    if (!cardRef.current || !cardData) return;
    setDownloading(true);
    
    // Backup original browser methods
    const originalGetComputedStyle = window.getComputedStyle;
    const originalGetPropertyValue = CSSStyleDeclaration.prototype.getPropertyValue;

    // Intercept and sanitize modern CSS colors (lab, oklab, oklch) to prevent html2canvas crashes
    const sanitizeColor = (val: string) => {
      if (typeof val === 'string' && (val.includes('lab(') || val.includes('oklab(') || val.includes('oklch('))) {
        return 'rgba(0, 0, 0, 0)'; // fallback to safe transparent
      }
      return val;
    };

    // Override getPropertyValue
    CSSStyleDeclaration.prototype.getPropertyValue = function(property) {
      const val = originalGetPropertyValue.call(this, property);
      return sanitizeColor(val);
    };

    // Override getComputedStyle
    window.getComputedStyle = function(el, pseudo) {
      const style = originalGetComputedStyle(el, pseudo);
      return new Proxy(style, {
        get(target, prop) {
          const val = target[prop as any];
          if (typeof val === 'function') {
            if (prop === 'getPropertyValue') {
              return function(p: string) {
                const v = target.getPropertyValue(p);
                return sanitizeColor(v);
              };
            }
            return (val as any).bind(target);
          }
          return sanitizeColor(val);
        }
      });
    };

    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const element = cardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2.5, // High resolution output
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#0f172a' // Solid background for dark mode card
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Calculate portrait size (standard ISO credit card ratio is ~1.58, but we design a larger printable badge)
      const width = 360;
      const height = 540;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [width, height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`Peerstack-StudentCard-${cardData.studentCardID}.pdf`);
    } catch (err) {
      console.error('PDF download error:', err);
    } finally {
      // Restore original browser methods immediately
      window.getComputedStyle = originalGetComputedStyle;
      CSSStyleDeclaration.prototype.getPropertyValue = originalGetPropertyValue;
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
          <p className="text-sm font-semibold text-muted">Forging student card credentials...</p>
        </div>
      </div>
    );
  }

  if (error || !cardData) {
    return (
      <div className="space-y-6 max-w-md mx-auto mt-10">
        <Card className="glass border-error/20 p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold">Credential Error</h2>
          <p className="text-sm text-muted">{error || 'Unable to retrieve your student card card data.'}</p>
          <Link href="/student" className="inline-block">
            <Button variant="secondary" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150';

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Navigation & Actions */}
      <div className="flex items-center justify-between gap-4">
        <Link href="/student">
          <Button variant="ghost" className="flex items-center gap-2 text-xs font-bold text-muted hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </Link>
        
        <Button
          onClick={downloadPdf}
          disabled={downloading}
          className="flex items-center gap-2 bg-gradient-to-r from-accent to-indigo-500 hover:from-accent/95 hover:to-indigo-500/95 shadow-md py-2 px-4 rounded-xl text-xs font-bold"
        >
          {downloading ? (
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download PDF
        </Button>
      </div>

      {/* Main Student Card Canvas */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full flex justify-center"
      >
        <div
          ref={cardRef}
          id="student-card-badge"
          className="w-[360px] h-[540px] rounded-3xl bg-slate-900 border-2 border-slate-800 text-white relative flex flex-col justify-between overflow-hidden shadow-2xl p-6 select-none"
          style={{ fontFamily: 'var(--font-inter), sans-serif' }}
        >
          {/* Futuristic Background Accents */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent" />

          {/* Top Branding Section */}
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2.5">
              {/* Premium Logo Icon */}
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent to-indigo-600 flex items-center justify-center shadow-md">
                <span className="font-display font-extrabold text-white text-lg tracking-tighter">P</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-base font-extrabold tracking-tight uppercase text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">
                  Peerstack
                </span>
                <span className="text-[9px] font-bold text-accent tracking-widest uppercase mt-0.5">ACADEMY</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[8px] font-extrabold tracking-wider text-muted uppercase">Student Pass</span>
              <div className="flex items-center gap-1 mt-1 text-emerald-400">
                <ShieldCheck className="h-3 w-3 shrink-0" />
                <span className="text-[9px] font-bold uppercase tracking-wider">VERIFIED</span>
              </div>
            </div>
          </div>

          {/* Double Photo Side-by-Side Area */}
          <div className="grid grid-cols-2 gap-4 my-auto">
            {/* Primary Profile Avatar */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-slate-700/80 shadow-md bg-slate-950">
                <img
                  src={cardData.profilePhoto ? (cardData.profilePhoto.startsWith('http') ? cardData.profilePhoto : `${BACKEND_URL}${cardData.profilePhoto}`) : defaultAvatar}
                  alt="Profile Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">PRIMARY IMAGE</span>
            </div>

            {/* Face ID Biometric Verification Photo */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-slate-700/80 shadow-md bg-slate-950">
                {cardData.facePhoto ? (
                  <img
                    src={cardData.facePhoto.startsWith('http') ? cardData.facePhoto : `${BACKEND_URL}${cardData.facePhoto}`}
                    alt="Biometric Verification"
                    className="w-full h-full object-cover border-b-2 border-emerald-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-1 bg-slate-900/50">
                    <Fingerprint className="h-6 w-6 text-slate-700" />
                    <span className="text-[8px] font-bold uppercase tracking-tighter">UNREGISTERED</span>
                  </div>
                )}
              </div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">BIOMETRIC FACE ID</span>
            </div>
          </div>

          {/* Bottom Card Holder Details & Attributes */}
          <div className="space-y-4">
            {/* Student Name */}
            <div className="text-center">
              <h2 className="font-display text-xl font-bold tracking-tight text-white leading-tight">
                {cardData.name}
              </h2>
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mt-1 block">
                ACADEMIC ROSTER MEMBER
              </span>
            </div>

            {/* Structured Card Grid */}
            <div className="grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-4 text-xs font-semibold">
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Student Code</span>
                <span className="text-white font-mono font-bold tracking-wider">{cardData.studentCardID}</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Cohort Group</span>
                <span className="text-white truncate block">{cardData.cohort}</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Enrollment Date</span>
                <span className="text-slate-300 font-medium flex items-center gap-1.5 mt-0.5">
                  <Calendar className="h-3.5 w-3.5 text-accent shrink-0" />
                  {cardData.enrollmentDate}
                </span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Authority Signature</span>
                <span className="text-accent font-display font-bold italic tracking-wide block pt-0.5">Peerstack Reg</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
