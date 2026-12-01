import React, { useState, useEffect, useMemo } from 'react';
import { Student, BehaviorLog, GrowGlowDaily, ParentReply, TeacherSettings, ChatMessage } from '../types';
import { getPortalTheme, savePortalTheme } from '../utils/storage';
import { Heart, Sparkles, MessageSquare, ArrowUpDown, Filter, Printer, Calendar, ShieldCheck, HelpCircle, FileText, CheckCircle2, Download, FolderDown, Search, PenTool, Bell, BellOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import TracksIllustration from './TracksIllustration';
import { downloadReportFile, downloadAllReportsFile } from '../utils/reportDownloader';
import SignatureCanvas from './SignatureCanvas';

interface ParentProps {
  student: Student;
  logs: BehaviorLog[];
  growGlow: GrowGlowDaily[];
  onAddParentReply: (logId: string, text: string) => void;
  onSignGrowGlow: (studentId: string, dateStr: string, signatureText: string, isSecondParent?: boolean) => void;
  onLogout: () => void;
  teacherSettings?: TeacherSettings | null;
  chatMessages?: ChatMessage[];
  onSendMessage?: (sender: 'parent' | 'teacher' | 'co_teacher', senderName: string, recipientId: string, text: string) => void;
  notificationsEnabled?: boolean;
  onToggleNotifications?: () => void;
}

export default function ParentPortalView({ 
  student, 
  logs, 
  growGlow, 
  onAddParentReply, 
  onSignGrowGlow, 
  onLogout, 
  teacherSettings,
  chatMessages = [],
  onSendMessage,
  notificationsEnabled = true,
  onToggleNotifications
}: ParentProps) {
  // Portal theme state
  const [theme, setTheme] = useState(() => {
    const cached = localStorage.getItem(`sp_portal_theme_${student.parentCode}`);
    if (cached) return cached;
    return teacherSettings?.schoolPrimaryColor ? 'school' : 'sky';
  });
  
  const [parentChatInput, setParentChatInput] = useState('');
  
  // Filtering and Sorting state
  const [selectedDay, setSelectedDay] = useState<string>('all'); // 'all', 'Monday', 'Tuesday', etc.
  const [selectedScoreFilter, setSelectedScoreFilter] = useState<string>('all'); // 'all', 'high', 'low'
  const [sortOrder, setSortOrder] = useState<'recent' | 'oldest'>('recent');
  const [selectedActivityFilter, setSelectedActivityFilter] = useState<string | null>(null);

  // Sparkles animation greeting state
  const [showSparkleBanner, setShowSparkleBanner] = useState(true);

  // New reply input state
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});

  // Local state for parent signatures input
  const [sigText1, setSigText1] = useState('');
  const [sigText2, setSigText2] = useState('');

  // Parent PDF Archive Search Engine state
  const [archiveSearchQuery, setArchiveSearchQuery] = useState('');

  // Parent signature persistence states
  const [parentSavedSig1, setParentSavedSig1] = useState<string | null>(() => {
    return localStorage.getItem(`sp_parent_saved_sig1_${student.parentCode}`) || null;
  });
  const [parentSavedSig2, setParentSavedSig2] = useState<string | null>(() => {
    return localStorage.getItem(`sp_parent_saved_sig2_${student.parentCode}`) || null;
  });
  const [saveParentSigPreference1, setSaveParentSigPreference1] = useState(true);
  const [saveParentSigPreference2, setSaveParentSigPreference2] = useState(true);

  const visibility = useMemo(() => {
    return teacherSettings?.parentPortalVisibility || {
      scores: true,
      growGlow: true,
      supportPlan: true,
      progressTracks: true,
      pdfArchive: true
    };
  }, [teacherSettings?.parentPortalVisibility]);

  const leftVisibleCount = useMemo(() => {
    return [
      visibility.growGlow !== false,
      visibility.progressTracks !== false,
      visibility.supportPlan !== false,
      visibility.pdfArchive !== false
    ].filter(Boolean).length;
  }, [visibility]);

  const rightVisible = useMemo(() => {
    return visibility.scores !== false;
  }, [visibility]);

  const leftColumnClass = rightVisible 
    ? (leftVisibleCount > 0 ? 'lg:col-span-4' : 'hidden') 
    : (leftVisibleCount > 0 ? 'lg:col-span-12' : 'hidden');

  const rightColumnClass = leftVisibleCount > 0 
    ? (rightVisible ? 'lg:col-span-8' : 'hidden') 
    : (rightVisible ? 'lg:col-span-12' : 'hidden');

  // Compile student dates in parent portal
  const parentDates = useMemo(() => {
    const datesSet = new Set<string>();
    logs.filter(l => l.studentId === student.id).forEach(l => datesSet.add(l.date));
    growGlow.filter(g => g.studentId === student.id).forEach(g => datesSet.add(g.date));
    return Array.from(datesSet).sort((a, b) => b.localeCompare(a));
  }, [student.id, logs, growGlow]);

  // Compile full information for parent historical archive
  const parentHistoricalSummaries = useMemo(() => {
    return parentDates.map(dateStr => {
      const dateLogs = logs.filter(l => l.studentId === student.id && l.date === dateStr);
      const gg = growGlow.find(g => g.studentId === student.id && g.date === dateStr);
      const brks = []; // sensory breaks can be passed if needed, or keeping simple
      const tmrs = [];

      const searchableText = [
        dateStr,
        gg?.glow || '',
        gg?.grow || '',
        dateLogs.map(l => l.activity).join(' '),
        dateLogs.map(l => l.comment).join(' '),
        new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      ].join(' ').toLowerCase();

      return {
        date: dateStr,
        gg,
        logs: dateLogs,
        searchableText
      };
    });
  }, [student.id, parentDates, logs, growGlow]);

  const filteredParentSummaries = useMemo(() => {
    const query = archiveSearchQuery.trim().toLowerCase();
    if (!query) return parentHistoricalSummaries;
    return parentHistoricalSummaries.filter(s => s.searchableText.includes(query));
  }, [parentHistoricalSummaries, archiveSearchQuery]);

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    savePortalTheme(student.parentCode, newTheme);
  };

  const handlePrintDate = (dateStr: string) => {
    const dateLogs = logs.filter(l => l.studentId === student.id && l.date === dateStr);
    const gg = growGlow.find(g => g.studentId === student.id && g.date === dateStr);
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const title = `${student.name} - Daily Progress Report (${dateStr})`;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1E293B; margin: 40px; line-height: 1.5; }
            h1 { font-size: 22px; color: #0F172A; border-bottom: 2px solid #0EA5E9; padding-bottom: 12px; margin-bottom: 15px; font-weight: bold; }
            h3 { font-size: 14px; margin: 0 0 10px 0; color: #334155; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #E2E8F0; padding-bottom: 5px; }
            .section { margin-bottom: 25px; }
            .grid { display: flex; gap: 20px; }
            .col { flex: 1; padding: 15px; border-radius: 12px; }
            .glow { border: 1px solid #10B981; background: #ECFDF5; color: #064E3B; }
            .grow { border: 1px solid #6366F1; background: #EEF2FF; color: #312E81; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #E2E8F0; padding: 10px; text-align: left; font-size: 12px; }
            th { background: #F8FAFC; color: #475569; font-weight: 600; }
            .verified-badge { font-size: 8px; font-family: monospace; color: #10B981; font-weight: bold; text-transform: uppercase; margin-top: 3px; }
            .signature-box { font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 20px; color: #0EA5E9; line-height: 1; }
          </style>
        </head>
        <body>
          <h1>Daily Progress Summary Report</h1>
          <p style="margin-top:-10px; color:#64748B; font-size:13px;">Special Education Behavior Tracking System</p>
          <div style="background:#F8FAFC; padding:12px; border-radius:8px; margin-bottom:20px; font-size:12px;">
            <strong>Student:</strong> ${student.name} | <strong>Date:</strong> ${dateStr} | <strong>Classroom Code:</strong> SPED-CLASS-A
          </div>
          
          <div class="section">
            <h3>🌟 Grow & Glow Summaries</h3>
            <div class="grid">
              <div class="col glow">
                <strong style="color:#065F46; font-size:12px;">🌟 Something Done Nicely (Glow):</strong>
                <p style="margin: 8px 0 0 0; white-space: pre-wrap;">${gg?.glow || 'Not inputted yet for this date.'}</p>
              </div>
              <div class="col grow">
                <strong style="color:#3730A3; font-size:12px;">🌱 Continuous Improvement (Grow):</strong>
                <p style="margin: 8px 0 0 0; white-space: pre-wrap;">${gg?.grow || 'Not inputted yet for this date.'}</p>
              </div>
            </div>
          </div>

          <div class="section">
            <h3>📊 Periodic Rating Timeline</h3>
            <table>
              <thead>
                <tr>
                  <th style="width: 80px;">Time</th>
                  <th style="width: 150px;">Activity</th>
                  <th style="width: 120px;">Setting</th>
                  <th style="width: 60px; text-align: center;">Score</th>
                  <th>Teacher Observations & Comments</th>
                </tr>
              </thead>
              <tbody>
                ${dateLogs.length > 0 ? dateLogs.map(l => `
                  <tr>
                    <td><strong>${l.time}</strong></td>
                    <td>${l.activity}</td>
                    <td>${l.setting}</td>
                    <td style="text-align: center; font-weight: bold;">${l.score}</td>
                    <td>${l.comment || '<span style="color:#94A3B8; font-style:italic;">No comment</span>'}</td>
                  </tr>
                `).join('') : '<tr><td colspan="5" style="text-align:center; color:#64748B; padding:15px;">No periodic behavior scores logged for this day.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div style="margin-top: 50px; display: flex; justify-content: space-between; border-top: 1px dashed #CBD5E1; padding-top: 30px;">
            <div style="width: 45%;">
              <div style="border-bottom: 1px solid #64748B; height: 35px; display: flex; align-items: flex-end; justify-content: center; font-size: 13px;">Lead Teacher</div>
              <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Teacher Signature & Review</div>
            </div>
            <div style="width: 45%; display: flex; flex-direction: column; justify-content: space-between; gap: 15px;">
              <div style="border-bottom: 1px solid #64748B; padding-bottom: 5px; text-align: center;">
                ${gg?.parentSignature ? `
                  <div class="signature-box">${gg.parentSignature}</div>
                  <div class="verified-badge">🛡️ VERIFIED DIGITAL SIGNATURE (GUARDIAN 1)</div>
                ` : '<div style="height:25px;"></div>'}
                <div style="font-size: 10px; color: #64748B; margin-top: 5px;">Parent / Guardian 1 Signature</div>
              </div>
              
              ${student.parentName2 ? `
                <div style="border-bottom: 1px solid #64748B; padding-bottom: 5px; text-align: center; margin-top:10px;">
                  ${gg?.parentSignature2 ? `
                    <div class="signature-box">${gg.parentSignature2}</div>
                    <div class="verified-badge">🛡️ VERIFIED DIGITAL SIGNATURE (GUARDIAN 2)</div>
                  ` : '<div style="height:25px;"></div>'}
                  <div style="font-size: 10px; color: #64748B; margin-top: 5px;">Parent / Guardian 2 Signature</div>
                </div>
              ` : ''}
            </div>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Setup theme-specific styling mappings
  const themeStyles: Record<string, {
    bg: string;
    border: string;
    text: string;
    btn: string;
    accentBg: string;
    pillActive: string;
    accentText: string;
    scoreAccent: string;
  }> = {
    school: {
      bg: 'from-school-bg to-slate-100/30',
      border: 'border-school-primary/20',
      text: 'text-school-primary',
      btn: 'bg-school-primary hover:bg-school-primary-hover text-white',
      accentBg: 'bg-school-bg',
      pillActive: 'bg-school-primary text-white',
      accentText: 'text-school-primary',
      scoreAccent: 'bg-school-bg text-school-primary border-school-primary/20'
    },
    sky: {
      bg: 'from-sky-50 to-indigo-50/50',
      border: 'border-sky-100',
      text: 'text-sky-600',
      btn: 'bg-sky-500 hover:bg-sky-600 text-white',
      accentBg: 'bg-sky-50',
      pillActive: 'bg-sky-500 text-white',
      accentText: 'text-sky-700',
      scoreAccent: 'bg-sky-50 text-sky-600 border-sky-100'
    },
    lavender: {
      bg: 'from-purple-50 to-indigo-50/50',
      border: 'border-purple-100',
      text: 'text-purple-600',
      btn: 'bg-purple-500 hover:bg-purple-600 text-white',
      accentBg: 'bg-purple-50',
      pillActive: 'bg-purple-500 text-white',
      accentText: 'text-purple-700',
      scoreAccent: 'bg-purple-50 text-purple-600 border-purple-100'
    },
    forest: {
      bg: 'from-emerald-50 to-teal-50/50',
      border: 'border-emerald-100',
      text: 'text-emerald-600',
      btn: 'bg-emerald-500 hover:bg-emerald-600 text-white',
      accentBg: 'bg-emerald-50',
      pillActive: 'bg-emerald-500 text-white',
      accentText: 'text-emerald-700',
      scoreAccent: 'bg-emerald-50 text-emerald-600 border-emerald-100'
    },
    sand: {
      bg: 'from-amber-50 to-orange-50/50',
      border: 'border-amber-100',
      text: 'text-amber-600',
      btn: 'bg-amber-500 hover:bg-amber-600 text-white',
      accentBg: 'bg-amber-50',
      pillActive: 'bg-amber-500 text-white',
      accentText: 'text-amber-700',
      scoreAccent: 'bg-amber-50 text-amber-600 border-amber-100'
    }
  };

  const style = themeStyles[theme] || themeStyles.sky;

  // Filter logs for this child
  let studentLogs = logs.filter((log) => log.studentId === student.id);

  // Helper to check what day of the week a YYYY-MM-DD string is
  const getDayNameOfDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  // Apply filters
  if (selectedDay !== 'all') {
    studentLogs = studentLogs.filter((log) => getDayNameOfDate(log.date) === selectedDay);
  }

  if (selectedScoreFilter === 'high') {
    // Score above 3 or high half
    const mid = (student.scoreRange.max + student.scoreRange.min) / 2;
    studentLogs = studentLogs.filter((log) => log.score >= mid);
  } else if (selectedScoreFilter === 'low') {
    const mid = (student.scoreRange.max + student.scoreRange.min) / 2;
    studentLogs = studentLogs.filter((log) => log.score < mid);
  }

  if (selectedActivityFilter) {
    studentLogs = studentLogs.filter((log) => log.activity === selectedActivityFilter);
  }

  // Apply sorting
  studentLogs.sort((a, b) => {
    const timeA = new Date(a.date + 'T' + a.time).getTime();
    const timeB = new Date(b.date + 'T' + b.time).getTime();
    return sortOrder === 'recent' ? timeB - timeA : timeA - timeB;
  });

  // Grow/Glow daily highlights (take latest for display)
  const sortedGrowGlow = growGlow
    .filter((g) => g.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const latestGrowGlow = sortedGrowGlow[0];

  const handleSendReply = (logId: string) => {
    const text = replyInputs[logId] || '';
    if (!text.trim()) return;
    onAddParentReply(logId, text.trim());
    setReplyInputs((prev) => ({ ...prev, [logId]: '' }));
  };

  // Sparkles generating array for visual background greeting
  const sparklesArray = Array.from({ length: 12 });

  const dynamicStyles = {
    '--school-primary': teacherSettings?.schoolPrimaryColor || '#0284c7',
    '--school-primary-hover': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}dd` : '#0369a1',
    '--school-secondary': teacherSettings?.schoolSecondaryColor || '#0f172a',
    '--school-accent': teacherSettings?.schoolAccentColor || '#10b981',
    '--school-bg': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}0d` : '#f0f9ff',
    '--school-light': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}20` : '#e0f2fe',
  } as React.CSSProperties;

  return (
    <div 
      className={`space-y-6 -mx-6 -my-8 p-6 bg-gradient-to-b ${style.bg} min-h-screen transition-all duration-500`}
      style={dynamicStyles}
    >
      
      {/* Sparkles Greeting Banner */}
      <AnimatePresence>
        {showSparkleBanner && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, type: 'spring' }}
            className={`relative bg-gradient-to-r ${style.bg} ${style.border} border p-6 rounded-3xl shadow-xs overflow-hidden`}
          >
            {/* Absolute positioning sparkles */}
            {sparklesArray.map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-amber-400 pointer-events-none"
                initial={{
                  x: Math.random() * 500,
                  y: Math.random() * 200,
                  scale: 0,
                  rotate: 0
                }}
                animate={{
                  scale: [0, 1.2, 0],
                  rotate: [0, 18, 36],
                  y: [null, '-=30']
                }}
                transition={{
                  duration: 2.5 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2
                }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.div>
            ))}

            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="p-1 bg-white rounded-lg shadow-2xs text-amber-500">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </span>
                  <div className="flex flex-col">
                    {teacherSettings?.schoolName && (
                      <span className="text-[10px] font-bold text-school-primary uppercase tracking-wider block">
                        🏫 {teacherSettings.schoolName}
                      </span>
                    )}
                    <h2 className="font-sans font-bold text-slate-800 text-lg leading-tight">
                      Welcome, {student.parentName}! ✨
                    </h2>
                  </div>
                </div>
                <p className="font-sans text-xs text-slate-600 leading-relaxed max-w-xl">
                  We are delighted to share today's daily milestones and progress summaries for <strong>{student.name}</strong>. Feel free to review reports, explore lesson times, filter behaviors, or respond directly to the classroom team!
                </p>
              </div>

              {/* Personalization & Notifications Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Personalization Palette */}
                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-3xs flex flex-col gap-1.5 shrink-0 justify-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Personalize Theme Color</span>
                  <div className="flex gap-2">
                    {teacherSettings?.schoolPrimaryColor && (
                      <button
                        onClick={() => handleThemeChange('school')}
                        className={`w-5 h-5 rounded-full border ${theme === 'school' ? 'ring-2 ring-offset-2 ring-school-primary' : 'border-transparent'}`}
                        style={{ backgroundColor: teacherSettings.schoolPrimaryColor }}
                        title={`${teacherSettings.schoolName || 'School'} Colors`}
                      />
                    )}
                    <button
                      onClick={() => handleThemeChange('sky')}
                      className={`w-5 h-5 rounded-full bg-sky-400 border ${theme === 'sky' ? 'ring-2 ring-offset-2 ring-sky-500' : 'border-transparent'}`}
                      title="Sky Calm"
                    />
                    <button
                      onClick={() => handleThemeChange('lavender')}
                      className={`w-5 h-5 rounded-full bg-purple-400 border ${theme === 'lavender' ? 'ring-2 ring-offset-2 ring-purple-500' : 'border-transparent'}`}
                      title="Lavender Mist"
                    />
                    <button
                      onClick={() => handleThemeChange('forest')}
                      className={`w-5 h-5 rounded-full bg-emerald-400 border ${theme === 'forest' ? 'ring-2 ring-offset-2 ring-emerald-500' : 'border-transparent'}`}
                      title="Forest Canopy"
                    />
                    <button
                      onClick={() => handleThemeChange('sand')}
                      className={`w-5 h-5 rounded-full bg-amber-400 border ${theme === 'sand' ? 'ring-2 ring-offset-2 ring-amber-500' : 'border-transparent'}`}
                      title="Warm Sand"
                    />
                  </div>
                </div>

                {/* Parent Portal Notifications Switch */}
                <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-3xs flex flex-col gap-1.5 shrink-0 justify-center min-w-[160px]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Alert Notifications</span>
                  <button
                    onClick={onToggleNotifications}
                    className="flex items-center justify-between gap-3 px-3 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl transition-all cursor-pointer text-left h-7"
                  >
                    <span className="flex items-center gap-1.5 text-2xs font-semibold text-slate-700">
                      {notificationsEnabled ? <Bell className="w-3.5 h-3.5 text-amber-500" /> : <BellOff className="w-3.5 h-3.5 text-slate-400" />}
                      {notificationsEnabled ? 'Alerts ON' : 'Muted'}
                    </span>
                    <span className={`w-2 h-2 rounded-full ${notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (Lg: 4/12) - GROW & GLOW DAILY SPOTLIGHTS */}
        <div className={`${leftColumnClass} space-y-6`}>
          
          {/* Active Grow & Glow */}
          {visibility.growGlow !== false && (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4 relative overflow-hidden">
            {student.isAbsent && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-white/50 backdrop-blur-3xs">
                <div className="rotate-[-12deg] border-4 border-rose-500/50 text-rose-500/50 text-4xl font-black tracking-widest uppercase px-4 py-2 rounded-xl">
                  ABSENT
                </div>
              </div>
            )}
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                🌟 Daily Grow & Glow Spotlight
              </h3>
              <span className="text-3xs font-mono text-gray-400">{latestGrowGlow?.date || 'Today'}</span>
            </div>

            {latestGrowGlow ? (
              <div className="space-y-4">
                {/* Glow summary */}
                <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                  <span className="block text-3xs font-bold text-emerald-600 uppercase tracking-wider mb-1">🌟 Glow - What went nicely</span>
                  <p className="font-sans text-xs text-slate-700 leading-relaxed font-medium">
                    {latestGrowGlow.glow}
                  </p>
                </div>

                {/* Grow summary */}
                <div className="p-3.5 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                  <span className="block text-3xs font-bold text-indigo-600 uppercase tracking-wider mb-1">🌱 Grow - Continuous Support</span>
                  <p className="font-sans text-xs text-slate-700 leading-relaxed">
                    {latestGrowGlow.grow}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                The teacher hasn't finalized the Grow & Glow card for today yet. Check back this afternoon!
              </p>
            )}
          </div>
          )}

          {/* Guardian E-Signature Review Board */}
          {latestGrowGlow && (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  <PenTool className="w-4 h-4 text-sky-500" /> Guardian Daily Sign-Off
                </h3>
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-mono font-bold uppercase">Today's Report</span>
              </div>

              <p className="text-[10px] text-slate-500 leading-normal">
                By typing your name below, you certify that you have reviewed the behavior log, periodic rating feed, and progress summaries for today.
              </p>

              <div className="space-y-4 pt-1">
                {/* Parent 1 (Primary Guardian) */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700">Guardian 1: {student.parentName}</span>
                    {latestGrowGlow.parentSignature ? (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ✓ Signed
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-500 font-medium">Pending Sign-off</span>
                    )}
                  </div>

                  {latestGrowGlow.parentSignature ? (
                    <div className="bg-emerald-50/30 border border-emerald-100/50 p-3 rounded-xl flex items-center justify-between">
                      <div>
                        {latestGrowGlow.parentSignature.startsWith('data:image/') ? (
                          <img 
                            src={latestGrowGlow.parentSignature} 
                            alt="Parent Signature" 
                            className="h-10 object-contain select-none" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span className="block text-[19px] text-sky-600 italic select-none" style={{ fontFamily: "'Brush Script MT', 'cursive', 'Georgia', serif" }}>
                            {latestGrowGlow.parentSignature}
                          </span>
                        )}
                        <span className="block text-[9px] text-slate-400 font-mono mt-1 uppercase tracking-wider">
                          Verified at {new Date(latestGrowGlow.parentSignedAt || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on {new Date(latestGrowGlow.parentSignedAt || '').toLocaleDateString()}
                        </span>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    </div>
                  ) : (
                    <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      {/* If parent has saved signature, show 1-click apply */}
                      {parentSavedSig1 ? (
                        <div className="space-y-2">
                          <span className="block text-[10px] text-slate-400 font-semibold">Your Saved E-Signature:</span>
                          <div className="border border-slate-200 rounded-lg p-2 bg-white flex items-center justify-between h-16">
                            <img 
                              src={parentSavedSig1} 
                              alt="Saved Draw Signature" 
                              className="h-full max-w-[70%] object-contain select-none" 
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                onSignGrowGlow(student.id, latestGrowGlow.date, parentSavedSig1, false);
                              }}
                              className="px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                            >
                              Apply Signature
                            </button>
                          </div>
                          <div className="text-right">
                            <button
                              type="button"
                              onClick={() => setParentSavedSig1(null)}
                              className="text-[10px] text-slate-400 hover:text-rose-500 font-medium underline"
                            >
                              Clear saved signature from device
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* Draw Sign pad */}
                          <SignatureCanvas
                            placeholderText="Draw your signature here to sign..."
                            onSave={(dataUrl) => {
                              if (saveParentSigPreference1) {
                                localStorage.setItem(`sp_parent_saved_sig1_${student.parentCode}`, dataUrl);
                                setParentSavedSig1(dataUrl);
                              }
                              onSignGrowGlow(student.id, latestGrowGlow.date, dataUrl, false);
                            }}
                          />
                          <label className="flex items-center gap-1.5 text-3xs font-medium text-slate-500 select-none cursor-pointer">
                            <input
                              type="checkbox"
                              checked={saveParentSigPreference1}
                              onChange={(e) => setSaveParentSigPreference1(e.target.checked)}
                              className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 h-3.5 w-3.5"
                            />
                            Save signature on this device for 1-click signatures in future days
                          </label>

                          <div className="border-t border-slate-200/60 pt-2 flex items-center gap-2">
                            <span className="text-3xs font-medium text-slate-400">Or Type Name:</span>
                            <input
                              type="text"
                              placeholder="Type name to sign..."
                              className="flex-grow text-xs px-2.5 py-1 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-medium bg-white"
                              value={sigText1}
                              onChange={(e) => setSigText1(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && sigText1.trim()) {
                                  onSignGrowGlow(student.id, latestGrowGlow.date, sigText1.trim(), false);
                                  setSigText1('');
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!sigText1.trim()) return;
                                onSignGrowGlow(student.id, latestGrowGlow.date, sigText1.trim(), false);
                                setSigText1('');
                              }}
                              disabled={!sigText1.trim()}
                              className={`px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer transition-all ${
                                sigText1.trim() 
                                  ? 'bg-slate-700 text-white hover:bg-slate-800' 
                                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              Sign
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Parent 2 (Secondary Guardian) - Optional */}
                {student.parentName2 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-700">Guardian 2: {student.parentName2}</span>
                      {latestGrowGlow.parentSignature2 ? (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                          ✓ Signed
                        </span>
                      ) : (
                        <span className="text-[10px] text-amber-500 font-medium">Pending Sign-off</span>
                      )}
                    </div>

                    {latestGrowGlow.parentSignature2 ? (
                      <div className="bg-emerald-50/30 border border-emerald-100/50 p-3 rounded-xl flex items-center justify-between">
                        <div>
                          {latestGrowGlow.parentSignature2.startsWith('data:image/') ? (
                            <img 
                              src={latestGrowGlow.parentSignature2} 
                              alt="Parent Signature" 
                              className="h-10 object-contain select-none" 
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <span className="block text-[19px] text-sky-600 italic select-none" style={{ fontFamily: "'Brush Script MT', 'cursive', 'Georgia', serif" }}>
                              {latestGrowGlow.parentSignature2}
                            </span>
                          )}
                          <span className="block text-[9px] text-slate-400 font-mono mt-1 uppercase tracking-wider">
                            Verified at {new Date(latestGrowGlow.parentSignedAt2 || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} on {new Date(latestGrowGlow.parentSignedAt2 || '').toLocaleDateString()}
                          </span>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      </div>
                    ) : (
                      <div className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                        {/* If parent has saved signature, show 1-click apply */}
                        {parentSavedSig2 ? (
                          <div className="space-y-2">
                            <span className="block text-[10px] text-slate-400 font-semibold">Your Saved E-Signature:</span>
                            <div className="border border-slate-200 rounded-lg p-2 bg-white flex items-center justify-between h-16">
                              <img 
                                src={parentSavedSig2} 
                                alt="Saved Draw Signature" 
                                className="h-full max-w-[70%] object-contain select-none" 
                                referrerPolicy="no-referrer"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  onSignGrowGlow(student.id, latestGrowGlow.date, parentSavedSig2, true);
                                }}
                                className="px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                              >
                                Apply Signature
                              </button>
                            </div>
                            <div className="text-right">
                              <button
                                type="button"
                                onClick={() => setParentSavedSig2(null)}
                                className="text-[10px] text-slate-400 hover:text-rose-500 font-medium underline"
                              >
                                Clear saved signature from device
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Draw Sign pad */}
                            <SignatureCanvas
                              placeholderText="Draw your signature here to sign..."
                              onSave={(dataUrl) => {
                                if (saveParentSigPreference2) {
                                  localStorage.setItem(`sp_parent_saved_sig2_${student.parentCode}`, dataUrl);
                                  setParentSavedSig2(dataUrl);
                                }
                                onSignGrowGlow(student.id, latestGrowGlow.date, dataUrl, true);
                              }}
                            />
                            <label className="flex items-center gap-1.5 text-3xs font-medium text-slate-500 select-none cursor-pointer">
                              <input
                                type="checkbox"
                                checked={saveParentSigPreference2}
                                onChange={(e) => setSaveParentSigPreference2(e.target.checked)}
                                className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 h-3.5 w-3.5"
                              />
                              Save signature on this device for 1-click signatures in future days
                            </label>

                            <div className="border-t border-slate-200/60 pt-2 flex items-center gap-2">
                              <span className="text-3xs font-medium text-slate-400">Or Type Name:</span>
                              <input
                                type="text"
                                placeholder="Type name to sign..."
                                className="flex-grow text-xs px-2.5 py-1 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-medium bg-white"
                                value={sigText2}
                                onChange={(e) => setSigText2(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && sigText2.trim()) {
                                    onSignGrowGlow(student.id, latestGrowGlow.date, sigText2.trim(), true);
                                    setSigText2('');
                                  }
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (!sigText2.trim()) return;
                                  onSignGrowGlow(student.id, latestGrowGlow.date, sigText2.trim(), true);
                                  setSigText2('');
                                }}
                                disabled={!sigText2.trim()}
                                className={`px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer transition-all ${
                                  sigText2.trim() 
                                    ? 'bg-slate-700 text-white hover:bg-slate-800' 
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                Sign
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tracks Towards Progress Visual Card */}
          {visibility.progressTracks !== false && (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                  🚂 Tracks Towards Progress
                </h3>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md uppercase tracking-wider">Journey</span>
              </div>
              <div className="relative w-full aspect-video bg-slate-50 rounded-xl overflow-hidden border border-slate-100 shadow-inner">
                <TracksIllustration size="lg" className="w-full h-full object-cover" />
              </div>
              <p className="font-sans text-[11px] text-slate-500 leading-normal text-center">
                We are on the express line to <strong>Successville</strong>! Small, consistent tracks build big, lifetime targets.
              </p>
            </div>
          )}

          {/* Active Support Accommodations & Goals */}
          {visibility.supportPlan !== false && (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" /> Active School Support Plan
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">Target Goals</span>
                  <ul className="space-y-1.5">
                    {student.goals.map((g, idx) => (
                      <li key={idx} className="bg-slate-50 p-2 rounded-lg text-slate-700 leading-snug">
                        🎯 {g}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <span className="block text-3xs font-bold text-slate-400 uppercase tracking-wider mb-1">Active Accommodations</span>
                  <ul className="space-y-1.5">
                    {student.accommodations.map((a, idx) => (
                      <li key={idx} className="bg-slate-50 p-2 rounded-lg text-slate-700 leading-snug">
                        ✏️ {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Historical PDF Daily Summaries & Archive Center */}
          {visibility.pdfArchive !== false && (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-sky-500" /> Historical PDF Archive
              </h3>
              <span className="text-3xs font-bold font-mono text-slate-400">DOCUMENTS</span>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal">
              Locate any historic summary page easily, review logs, verify digital sign-offs, and download them.
            </p>

            {/* Download complete compiled archive button */}
            <button
              onClick={() => downloadAllReportsFile(student, parentDates, logs, growGlow, [], [])}
              className="w-full py-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-sans text-xs font-bold rounded-xl border border-sky-100 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-3xs"
            >
              <FolderDown className="w-4 h-4 text-sky-500" /> Download Complete Archive
            </button>

            {/* Archive Search Engine Input */}
            <div className="relative pt-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search summaries by keyword or date..."
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-slate-50 font-medium"
                value={archiveSearchQuery}
                onChange={(e) => setArchiveSearchQuery(e.target.value)}
              />
            </div>

            {/* Historical Summaries List */}
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {filteredParentSummaries.length === 0 ? (
                <p className="text-center text-slate-400 text-3xs italic py-4">No matching days found.</p>
              ) : (
                filteredParentSummaries.map((summary) => {
                  const dateFormatted = new Date(summary.date + 'T00:00:00').toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric', year: 'numeric'
                  });
                  const isSigned1 = !!summary.gg?.parentSignature;
                  const isSigned2 = !!summary.gg?.parentSignature2;
                  
                  return (
                    <div key={summary.date} className="p-2.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-100 rounded-xl flex items-center justify-between gap-2 transition-all">
                      <div className="min-w-0">
                        <span className="block text-xs font-semibold text-slate-800 font-sans">{dateFormatted}</span>
                        <div className="flex flex-wrap gap-1 mt-1 text-[9px]">
                          {isSigned1 && (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full font-bold">
                              G1 Signed
                            </span>
                          )}
                          {student.parentName2 && isSigned2 && (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-full font-bold">
                              G2 Signed
                            </span>
                          )}
                          {(!isSigned1 && (!student.parentName2 || !isSigned2)) && (
                            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded-full font-bold">
                              Unsigned
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handlePrintDate(summary.date)}
                          className="px-2 py-1 bg-white hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 transition-colors cursor-pointer"
                          title="Print or view this day's summary"
                        >
                          View
                        </button>
                        <button
                          onClick={() => downloadReportFile(student, summary.date, logs, growGlow, [], [])}
                          className="px-2 py-1 bg-white hover:bg-slate-200 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 transition-colors cursor-pointer flex items-center gap-0.5"
                          title="Download report file"
                        >
                          <Download className="w-3 h-3 text-slate-500" /> Download
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          )}

          {/* Parent-Teacher Chat Card */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h3 className="font-sans font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-sky-500" /> Message Lead Teacher
              </h3>
              <span className="text-3xs font-bold font-mono text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> ONLINE
              </span>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal">
              Send questions or quick updates directly to your child's primary educator team.
            </p>

            {/* Chat message bubbles list */}
            <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 h-48 overflow-y-auto space-y-2 flex flex-col">
              {chatMessages.filter(m => m.recipientId === student.id && m.sender !== 'co_teacher').length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center text-center p-4">
                  <span className="text-[10px] text-slate-400 italic">No messages in thread yet. Type below to say hello!</span>
                </div>
              ) : (
                chatMessages
                  .filter(m => m.recipientId === student.id && m.sender !== 'co_teacher')
                  .map((msg) => {
                    const isParent = msg.sender === 'parent';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isParent ? 'items-end' : 'items-start'}`}
                      >
                        <div className={`max-w-[90%] rounded-xl p-2.5 text-[11px] leading-snug font-sans ${
                          isParent
                            ? 'bg-sky-500 text-white rounded-br-none'
                            : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-3xs'
                        }`}>
                          <p>{msg.text}</p>
                        </div>
                        <span className="text-[8px] text-slate-400 font-mono mt-0.5 px-0.5">
                          {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
              )}
            </div>

            {/* Parent Chat input box */}
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                placeholder="Type response to educator..."
                className="flex-grow text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-medium"
                value={parentChatInput}
                onChange={(e) => setParentChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && parentChatInput.trim() && onSendMessage) {
                    onSendMessage('parent', student.parentName || 'Parent', student.id, parentChatInput);
                    setParentChatInput('');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  if (parentChatInput.trim() && onSendMessage) {
                    onSendMessage('parent', student.parentName || 'Parent', student.id, parentChatInput);
                    setParentChatInput('');
                  }
                }}
                disabled={!parentChatInput.trim()}
                className={`px-3 py-1.5 font-sans text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  parentChatInput.trim()
                    ? 'bg-sky-500 hover:bg-sky-650 text-white shadow-3xs'
                    : 'bg-slate-150 text-slate-400 cursor-not-allowed'
                }`}
              >
                Send
              </button>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-sans text-xs font-semibold rounded-xl transition-all border border-slate-200"
          >
            ← Exit Parent Portal
          </button>
        </div>

        {/* RIGHT COLUMN (Lg: 8/12) - SCHEDULE & TIMELINE FILTER VIEW */}
        <div className={`${rightColumnClass} space-y-6`}>
          
          {/* Schedule / Subject blocks tab */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h3 className="font-sans font-semibold text-slate-800 text-sm mb-1.5">Subject Timeline & Activities</h3>
            <p className="font-sans text-xs text-gray-500 mb-4">Click any activity below to isolate behavior scores and observations recorded during that subject slot</p>

            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedActivityFilter(null)}
                className={`text-2xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                  selectedActivityFilter === null
                    ? 'bg-slate-800 border-slate-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Activities
              </button>
              {student.schedule.map((item) => {
                const logsForAct = logs.filter(l => l.studentId === student.id && l.activity === item.activity);
                const hasLogs = logsForAct.length > 0;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedActivityFilter(item.activity)}
                    className={`text-2xs px-3 py-1.5 rounded-lg border font-medium transition-all flex items-center gap-1.5 ${
                      selectedActivityFilter === item.activity
                        ? style.pillActive + ' border-transparent'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.time} - {item.activity}</span>
                    {hasLogs && (
                      <span className={`text-[9px] font-bold px-1 py-0.2 rounded-full ${selectedActivityFilter === item.activity ? 'bg-white text-slate-800' : 'bg-slate-200 text-slate-700'}`}>
                        {logsForAct.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timeline filter bar */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-3">
              <h3 className="font-sans font-semibold text-slate-800 text-sm">Periodic Rating Feed</h3>
              
              <div className="flex items-center gap-1">
                <span className="text-3xs text-gray-400 font-mono">Showing {studentLogs.length} entries</span>
              </div>
            </div>

            {/* Filter controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Day of the Week</label>
                <select
                  className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden bg-white text-slate-600"
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                >
                  <option value="all">📅 All Days</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Score Rating Filter</label>
                <select
                  className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden bg-white text-slate-600"
                  value={selectedScoreFilter}
                  onChange={(e) => setSelectedScoreFilter(e.target.value)}
                >
                  <option value="all">⚡ All Ratings</option>
                  <option value="high">✨ Fantastic / High ({(student.scoreRange.max + student.scoreRange.min)/2}+)</option>
                  <option value="low">⚠️ Struggled / Low (&lt; {(student.scoreRange.max + student.scoreRange.min)/2})</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-gray-400 mb-1">Sort Timeline</label>
                <button
                  type="button"
                  onClick={() => setSortOrder(prev => prev === 'recent' ? 'oldest' : 'recent')}
                  className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg bg-white hover:bg-slate-50 transition-colors text-slate-600 text-left flex items-center justify-between"
                >
                  <span>{sortOrder === 'recent' ? 'Most Recent First' : 'Oldest First'}</span>
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </div>
          </div>

          {/* Feed Content */}
          <div className="space-y-4">
            {studentLogs.length === 0 ? (
              <div className="bg-white p-12 text-center border border-dashed border-gray-200 rounded-2xl">
                <p className="font-sans text-xs text-slate-400 italic">No logged events match the active filter criteria.</p>
              </div>
            ) : (
              studentLogs.map((log) => {
                const midVal = (student.scoreRange.max + student.scoreRange.min) / 2;
                const isHigh = log.score >= midVal;
                
                return (
                  <div key={log.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                    
                    {/* Log Card Header */}
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-sans font-semibold text-xs text-slate-800">
                            {log.activity}
                          </span>
                          <span className="text-3xs text-gray-400 font-mono">
                            {getDayNameOfDate(log.date)}, {log.date} at {log.time}
                          </span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-mono mt-1 inline-block">
                          Setting: {log.setting}
                        </span>
                      </div>

                      {/* Score circle */}
                      <div className="text-right flex items-center gap-2">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-sm border ${
                          isHigh ? style.scoreAccent : 'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {log.score}
                        </span>
                      </div>
                    </div>

                    {/* Comment explanation */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                      <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Teacher Comment</span>
                      <p className="font-sans text-xs text-slate-700 leading-relaxed font-medium">
                        {log.comment || 'No comment entered.'}
                      </p>
                    </div>

                    {/* Triggers logged */}
                    {log.triggers.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {log.triggers.map((t) => (
                          <span key={t} className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-md">
                            ⚡ {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Parent Replies section */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Parent-Teacher Discussion</span>

                      {log.parentReplies.length > 0 && (
                        <div className="space-y-2">
                          {log.parentReplies.map((rep) => (
                            <div key={rep.id} className="p-2.5 bg-sky-50/50 rounded-lg border border-sky-100/30 text-xs">
                              <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                                <span className="font-bold text-sky-700">{rep.author} (Parent)</span>
                                <span>{new Date(rep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="font-sans text-slate-600 leading-relaxed">{rep.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply Form */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="flex-1 text-xs px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                          placeholder="Reply or leave a note for the teacher..."
                          value={replyInputs[log.id] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setReplyInputs((prev) => ({ ...prev, [log.id]: val }));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSendReply(log.id);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSendReply(log.id)}
                          className={`px-3 py-1.5 font-sans text-xs font-semibold rounded-lg shrink-0 ${style.btn}`}
                        >
                          Send
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
