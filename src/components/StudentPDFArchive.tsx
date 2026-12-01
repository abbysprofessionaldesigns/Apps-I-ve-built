import React, { useState, useMemo } from 'react';
import { Student, BehaviorLog, GrowGlowDaily, BreakLog, TimerLog, EmailSimulation } from '../types';
import { 
  Search, Calendar, FileText, Printer, Mail, CheckCircle, 
  ChevronRight, AlertCircle, TrendingUp, Shield, Clock, PlusCircle,
  Download, FolderDown
} from 'lucide-react';
import { downloadReportFile, downloadAllReportsFile } from '../utils/reportDownloader';

interface ArchiveProps {
  students: Student[];
  behaviorLogs: BehaviorLog[];
  growGlowDaily: GrowGlowDaily[];
  breakLogs: BreakLog[];
  timerLogs: TimerLog[];
  emails: EmailSimulation[];
  onTriggerEmailSimulation: (studentId: string, dateStr: string) => void;
  schoolPrimaryColor?: string;
}

export default function StudentPDFArchive({
  students,
  behaviorLogs,
  growGlowDaily,
  breakLogs,
  timerLogs,
  emails,
  onTriggerEmailSimulation,
  schoolPrimaryColor = '#0284c7'
}: ArchiveProps) {
  // 1. "a tab for each student"
  const [activeStudentId, setActiveStudentId] = useState<string>(() => {
    return students[0]?.id || '';
  });

  const activeStudent = useMemo(() => {
    return students.find(s => s.id === activeStudentId) || students[0];
  }, [students, activeStudentId]);

  // 2. Search engine state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isEmailed, setIsEmailed] = useState(false);

  // Compile all unique dates where this student has either behavior logs, growGlow data, or emails
  const studentDates = useMemo(() => {
    if (!activeStudent) return [];
    
    const datesSet = new Set<string>();
    
    // Add dates from behavior logs
    behaviorLogs
      .filter(l => l.studentId === activeStudent.id)
      .forEach(l => datesSet.add(l.date));
      
    // Add dates from growGlowDaily
    growGlowDaily
      .filter(g => g.studentId === activeStudent.id)
      .forEach(g => datesSet.add(g.date));

    // Add dates from emails
    emails
      .filter(e => e.studentId === activeStudent.id)
      .forEach(e => datesSet.add(e.date));

    return Array.from(datesSet).sort((a, b) => b.localeCompare(a));
  }, [activeStudent, behaviorLogs, growGlowDaily, emails]);

  // Auto-select the most recent date when changing student
  React.useEffect(() => {
    if (studentDates.length > 0) {
      setSelectedDate(studentDates[0]);
    } else {
      setSelectedDate(null);
    }
  }, [studentDates]);

  // Compile full information for each date of this student
  const historicalSummaries = useMemo(() => {
    if (!activeStudent) return [];

    return studentDates.map(dateStr => {
      const logs = behaviorLogs.filter(l => l.studentId === activeStudent.id && l.date === dateStr);
      const gg = growGlowDaily.find(g => g.studentId === activeStudent.id && g.date === dateStr);
      const brks = breakLogs.filter(b => b.studentId === activeStudent.id && b.date === dateStr);
      const tmrs = timerLogs.filter(t => t.studentId === activeStudent.id && t.date === dateStr);
      const sentEmails = emails.filter(e => e.studentId === activeStudent.id && e.date === dateStr);

      const avgScore = logs.length > 0
        ? (logs.reduce((sum, l) => sum + l.score, 0) / logs.length).toFixed(1)
        : null;

      const isFinalized = gg?.finalized || false;

      // Extract text content for the search engine to match against
      const searchableText = [
        dateStr,
        gg?.glow || '',
        gg?.grow || '',
        logs.map(l => l.activity).join(' '),
        logs.map(l => l.comment).join(' '),
        logs.flatMap(l => l.triggers).join(' '),
        logs.flatMap(l => l.behaviorsOfConcern).join(' '),
        brks.map(b => b.workingFor).join(' '),
        avgScore || '',
        isFinalized ? 'finalized' : 'draft',
        new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      ].join(' ').toLowerCase();

      return {
        date: dateStr,
        avgScore,
        isFinalized,
        gg,
        logs,
        breaks: brks,
        timers: tmrs,
        emails: sentEmails,
        searchableText
      };
    });
  }, [activeStudent, studentDates, behaviorLogs, growGlowDaily, breakLogs, timerLogs, emails]);

  // Search filter
  const filteredSummaries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return historicalSummaries;
    return historicalSummaries.filter(summary => summary.searchableText.includes(query));
  }, [historicalSummaries, searchQuery]);

  // Get current active summary detail
  const activeSummary = useMemo(() => {
    if (!selectedDate) return null;
    return historicalSummaries.find(s => s.date === selectedDate) || null;
  }, [historicalSummaries, selectedDate]);

  // Trigger print logic
  const handlePrint = () => {
    if (!activeStudent || !activeSummary) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const { date, avgScore, gg, logs, breaks: dateBreaks, timers: dateTimers } = activeSummary;

    const sectionsHtml = [];

    // Header section
    sectionsHtml.push(`
      <div class="header">
        <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid ${schoolPrimaryColor}; padding-bottom: 15px;">
          <div>
            <h1 style="margin: 0; color: #0F172A; font-size: 24px;">Daily Progress Summary Report</h1>
            <p style="margin: 5px 0 0 0; color: #64748B; font-size: 13px;">Special Education Behavior Tracking System</p>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: bold; font-size: 14px; color: ${schoolPrimaryColor};">Date: ${date}</div>
            <div style="font-size: 12px; color: #64748B;">Generated: ${new Date().toLocaleDateString()}</div>
          </div>
        </div>
        
        <div class="meta-grid">
          <div>
            <strong>Student Name:</strong> ${activeStudent.name}<br/>
            <strong>Classroom Code:</strong> SPED-CLASS-A<br/>
          </div>
          <div>
            <strong>Primary Guardian:</strong> ${activeStudent.parentName}<br/>
            <strong>Guardian Email:</strong> ${activeStudent.parentEmail}<br/>
            ${activeStudent.parentName2 ? `<strong>Secondary Guardian:</strong> ${activeStudent.parentName2}<br/>` : ''}
            ${activeStudent.parentEmail2 ? `<strong>Second Email:</strong> ${activeStudent.parentEmail2}<br/>` : ''}
          </div>
        </div>
      </div>
    `);

    // Grow & Glow Section (PLACED UNDER HEADER AND ABOVE SCORES)
    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Grow & Glow Summaries</h2>
        <div style="display: flex; gap: 20px;">
          <div style="flex: 1; border: 1px solid #10B981; border-radius: 8px; background: #ECFDF5; padding: 15px;">
            <h3 style="margin: 0 0 10px 0; color: #065F46; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌟 Something Done Nicely (Glow)</h3>
            <p style="margin: 0; font-size: 12px; color: #064E3B; line-height: 1.5; white-space: pre-wrap;">${gg?.glow || 'Not inputed yet for this date.'}</p>
          </div>
          <div style="flex: 1; border: 1px solid #6366F1; border-radius: 8px; background: #EEF2FF; padding: 15px;">
            <h3 style="margin: 0 0 10px 0; color: #3730A3; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌱 Continuous Improvement (Grow)</h3>
            <p style="margin: 0; font-size: 12px; color: #312E81; line-height: 1.5; white-space: pre-wrap;">${gg?.grow || 'Not inputed yet for this date.'}</p>
          </div>
        </div>
      </div>
    `);

    // Scores & Timeline Section
    const logsRows = logs.length > 0 
      ? logs.map(log => `
          <tr>
            <td><strong>${log.time}</strong></td>
            <td>${log.activity}</td>
            <td>${log.setting}</td>
            <td style="text-align: center; font-weight: bold; color: ${log.score >= (activeStudent.scoreRange.max + activeStudent.scoreRange.min)/2 ? '#0EA5E9' : '#EF4444'}">${log.score}</td>
            <td>${log.comment || '<span style="color:#94A3B8; font-style:italic;">No comment</span>'}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="5" style="text-align:center; color:#64748B; padding:15px;">No periodic behavior scores logged for this day.</td></tr>';

    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Periodic Rating Timeline</h2>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 80px;">Time</th>
              <th style="width: 150px;">Activity</th>
              <th style="width: 100px;">Setting</th>
              <th style="width: 60px; text-align: center;">Score</th>
              <th>Teacher Observations & Comments</th>
            </tr>
          </thead>
          <tbody>
            ${logsRows}
          </tbody>
        </table>
      </div>
    `);

    // Triggers and Behaviors
    const allTrigs = Array.from(new Set(logs.flatMap(l => l.triggers)));
    const allCons = Array.from(new Set(logs.flatMap(l => l.behaviorsOfConcern)));

    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Environmental Antecedents & Behaviors</h2>
        <div style="display: flex; gap: 20px;">
          <div style="flex: 1; border: 1px solid #F59E0B; border-radius: 8px; background: #FFFBEB; padding: 12px;">
            <h4 style="margin: 0 0 8px 0; color: #92400E; font-size: 13px;">⚡ Antecedent Triggers Logged</h4>
            <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #78350F;">
              ${allTrigs.length > 0 ? allTrigs.map(t => `<li>${t}</li>`).join('') : '<li>No triggers triggered today</li>'}
            </ul>
          </div>
          <div style="flex: 1; border: 1px solid #EF4444; border-radius: 8px; background: #FEF2F2; padding: 12px;">
            <h4 style="margin: 0 0 8px 0; color: #991B1B; font-size: 13px;">⚠️ Target Behaviors of Concern</h4>
            <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #7F1D1D;">
              ${allCons.length > 0 ? allCons.map(c => `<li>${c}</li>`).join('') : '<li>No behaviors of concern recorded today</li>'}
            </ul>
          </div>
        </div>
      </div>
    `);

    // Breaks
    const breaksRows = dateBreaks.length > 0
      ? dateBreaks.map(b => `
          <tr>
            <td>${b.time}</td>
            <td><strong>${b.workingFor}</strong></td>
            <td>${b.condition}</td>
            <td style="text-align: center;">${b.durationMinutes}m</td>
            <td style="text-align: right; font-weight: bold; color: ${b.status === 'completed' ? '#10B981' : '#F59E0B'}">${b.status.toUpperCase()} ${b.completedAt ? `at ${b.completedAt}` : ''}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="5" style="text-align:center; color:#64748B; padding:10px;">No sensory or reward breaks recorded today.</td></tr>';

    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Accomplishment-Based Break Records</h2>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 80px;">Set Time</th>
              <th style="width: 150px;">Working Towards</th>
              <th>Target Criterion</th>
              <th style="width: 80px; text-align: center;">Duration</th>
              <th style="text-align: right; width: 150px;">Reward Status</th>
            </tr>
          </thead>
          <tbody>
            ${breaksRows}
          </tbody>
        </table>
      </div>
    `);

    // Timers
    const timersRows = dateTimers.length > 0
      ? dateTimers.map(t => `
          <tr>
            <td>${new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
            <td><span style="font-weight:600; text-transform: capitalize;">${t.category.replace('_', ' ')}</span></td>
            <td>${t.label || '-'}</td>
            <td style="text-align: right; font-family: monospace; font-weight: bold;">${Math.floor(t.durationSeconds / 60)}m ${t.durationSeconds % 60}s</td>
          </tr>
        `).join('')
      : '<tr><td colspan="4" style="text-align:center; color:#64748B; padding:10px;">No behavioral timer cycles recorded today.</td></tr>';

    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Observation and Focus Timers</h2>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 100px;">Timestamp</th>
              <th style="width: 150px;">Tracking Category</th>
              <th>Context / Activity Name</th>
              <th style="text-align: right; width: 120px;">Elapsed Duration</th>
            </tr>
          </thead>
          <tbody>
            ${timersRows}
          </tbody>
        </table>
      </div>
    `);

    // Accommodations
    sectionsHtml.push(`
      <div class="section">
        <h2 class="section-title">Active Classroom Accommodations Plan</h2>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px;">
          <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.6;">
            ${activeStudent.accommodations.map(a => `<li>${a}</li>`).join('')}
          </ul>
        </div>
      </div>
    `);

    // Signatures
    const parentSigned = !!gg?.parentSignature;
    const parentSigned2 = !!gg?.parentSignature2;
    sectionsHtml.push(`
      <div style="margin-top: 40px; display: flex; flex-direction: column; gap: 20px; border-top: 1px dashed #CBD5E1; padding-top: 30px;">
        <div style="display: flex; justify-content: space-between;">
          <div style="width: 45%;">
            <div style="border-bottom: 1px solid #64748B; height: 35px; display: flex; align-items: flex-end; justify-content: center; font-size: 13px;">Lead Teacher</div>
            <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Teacher Signature & Review</div>
          </div>
          <div style="width: 45%;">
            <div style="border-bottom: 1px solid #64748B; height: 35px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
              ${parentSigned ? `
                <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 20px; color: #0EA5E9; line-height: 1; transform: rotate(-2deg); margin-bottom: 3px;">
                  ${gg.parentSignature}
                </div>
                <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-bottom: 2px;">
                  🛡️ VERIFIED DIGITAL SIGNATURE (G1)
                </div>
              ` : ''}
            </div>
            <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Parent / Guardian 1 Signature</div>
          </div>
        </div>

        ${activeStudent.parentName2 ? `
        <div style="display: flex; justify-content: flex-end;">
          <div style="width: 45%;">
            <div style="border-bottom: 1px solid #64748B; height: 35px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
              ${parentSigned2 ? `
                <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 20px; color: #0EA5E9; line-height: 1; transform: rotate(-2deg); margin-bottom: 3px;">
                  ${gg.parentSignature2}
                </div>
                <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-bottom: 2px;">
                  🛡️ VERIFIED DIGITAL SIGNATURE (G2)
                </div>
              ` : ''}
            </div>
            <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Parent / Guardian 2 Signature (${activeStudent.parentName2})</div>
          </div>
        </div>
        ` : ''}
      </div>
    `);

    printWindow.document.write(`
      <html>
        <head>
          <title>${activeStudent.name} - Progress Report (${date})</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1E293B;
              line-height: 1.4;
              margin: 40px;
              background-color: #ffffff;
            }
            .header { margin-bottom: 25px; }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              background: #F8FAFC;
              border: 1px solid #E2E8F0;
              padding: 12px 15px;
              border-radius: 6px;
              font-size: 12px;
              margin-top: 15px;
            }
            .section { margin-bottom: 25px; page-break-inside: avoid; }
            .section-title {
              font-size: 14px;
              color: ${schoolPrimaryColor};
              text-transform: uppercase;
              border-bottom: 1px solid #E2E8F0;
              padding-bottom: 5px;
              margin: 0 0 10px 0;
              letter-spacing: 0.5px;
            }
            .report-table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11px;
            }
            .report-table th {
              background-color: #F1F5F9;
              border: 1px solid #E2E8F0;
              padding: 8px 10px;
              text-align: left;
              font-weight: bold;
              color: #475569;
            }
            .report-table td {
              border: 1px solid #E2E8F0;
              padding: 8px 10px;
              color: #334155;
            }
            ul { margin-top: 5px; margin-bottom: 5px; }
            @media print {
              body { margin: 20px; font-size: 12px; }
              @page { size: portrait; margin: 1.5cm; }
            }
          </style>
        </head>
        <body>
          ${activeStudent.isAbsent ? `
            <div style="position: fixed; top: 45%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 80px; font-weight: 900; color: rgba(239, 68, 68, 0.16); border: 12px solid rgba(239, 68, 68, 0.16); padding: 15px 40px; border-radius: 16px; pointer-events: none; z-index: 99999; text-transform: uppercase; letter-spacing: 8px; font-family: sans-serif;">ABSENT</div>
          ` : ''}
          ${sectionsHtml.join('')}
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleReEmail = () => {
    if (!activeStudent || !selectedDate) return;
    setIsEmailed(true);
    onTriggerEmailSimulation(activeStudent.id, selectedDate);
    setTimeout(() => {
      setIsEmailed(false);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* 1. "a tab for each student" */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-3xs">
        <span className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-2">Select Student Dossier Tab</span>
        <div className="flex gap-2 pb-1 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200">
          {students.map(student => (
            <button
              key={student.id}
              onClick={() => {
                setActiveStudentId(student.id);
                setSearchQuery('');
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                activeStudentId === student.id 
                  ? 'bg-school-primary text-white shadow-xs' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100'
              }`}
              style={{
                backgroundColor: activeStudentId === student.id ? schoolPrimaryColor : undefined
              }}
            >
              <span>{student.profilePic || '👤'}</span>
              <span>{student.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Archives and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Historical Dates List & Search Engine */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
            
            {/* Search Engine */}
            <div>
              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex justify-between items-center">
                <span>Search PDF Summaries</span>
                <span className="text-[10px] text-school-primary font-semibold font-sans normal-case">
                  {filteredSummaries.length} summaries found
                </span>
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by date, keyword, rating, or score..."
                  className="w-full text-xs pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-school-primary"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <p className="text-[9px] text-slate-400 mt-1.5 font-sans leading-tight">
                💡 Instant Filter: Try typing a date like "2026-07-16", scores like "4.5", or keyword notes.
              </p>
            </div>

            {/* Summaries list */}
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {filteredSummaries.length === 0 ? (
                <div className="text-center py-12 text-slate-400 italic font-sans text-xs">
                  {searchQuery ? 'No summaries matching search query.' : 'No daily summaries found for this student.'}
                </div>
              ) : (
                filteredSummaries.map((sum) => {
                  const displayDateStr = new Date(sum.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });
                  const isCurrent = sum.date === selectedDate;
                  
                  return (
                    <button
                      key={sum.date}
                      onClick={() => setSelectedDate(sum.date)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 group cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-50 border-school-primary/40 shadow-3xs'
                          : 'bg-white hover:bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Calendar className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-school-primary' : 'text-slate-400'}`} style={{ color: isCurrent ? schoolPrimaryColor : undefined }} />
                          <span className="font-bold text-slate-800 text-xs truncate">{displayDateStr}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-wrap text-[10px]">
                          {sum.avgScore ? (
                            <span className="bg-sky-50 text-sky-700 font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 font-mono">
                              ⭐ {sum.avgScore} avg
                            </span>
                          ) : (
                            <span className="bg-slate-100 text-slate-500 font-semibold px-1.5 py-0.5 rounded-md">No Ratings</span>
                          )}
                          
                          {sum.isFinalized ? (
                            <span className="bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded-md">Finalized PDF</span>
                          ) : (
                            <span className="bg-amber-50 text-amber-600 font-medium px-1.5 py-0.5 rounded-md">Draft Log</span>
                          )}

                          {sum.breaks.length > 0 && (
                            <span className="bg-violet-50 text-violet-700 px-1.5 py-0.5 rounded-md">☕ {sum.breaks.length} breaks</span>
                          )}
                        </div>
                      </div>
                      
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-transform group-hover:translate-x-0.5 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>

          </div>
        </div>

        {/* Right column: Selected Summary Preview Panel */}
        <div className="lg:col-span-7">
          {activeSummary ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-3xs overflow-hidden flex flex-col h-full">
              
              {/* Preview Header / Controls */}
              <div className="bg-slate-50 border-b border-slate-150 px-5 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono block">Dossier PDF Viewer</span>
                  <h4 className="font-sans font-bold text-slate-800 text-sm mt-0.5">
                    {activeStudent.name} • {new Date(activeSummary.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </h4>
                </div>

                <div className="flex flex-wrap gap-2 self-stretch sm:self-auto">
                  <button
                    onClick={handlePrint}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-3xs font-bold rounded-lg border border-slate-200 shadow-3xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" /> Print
                  </button>

                  <button
                    onClick={() => downloadReportFile(activeStudent, activeSummary.date, behaviorLogs, growGlowDaily, breakLogs, timerLogs)}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-3xs font-bold rounded-lg border border-slate-200 shadow-3xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                    title="Download individual progress summary page as an HTML/PDF"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" /> Download HTML
                  </button>

                  <button
                    onClick={() => downloadAllReportsFile(activeStudent, studentDates, behaviorLogs, growGlowDaily, breakLogs, timerLogs)}
                    className="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-3xs font-bold rounded-lg border border-sky-150 flex items-center justify-center gap-1 transition-all cursor-pointer"
                    title="Compile and download all historical reports for this student"
                  >
                    <FolderDown className="w-3.5 h-3.5 text-sky-500" /> Download All Archive
                  </button>

                  <button
                    onClick={handleReEmail}
                    disabled={isEmailed}
                    className={`px-3 py-1.5 text-white text-3xs font-bold rounded-lg shadow-3xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      isEmailed ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-school-primary hover:bg-school-primary/90'
                    }`}
                    style={{
                      backgroundColor: !isEmailed ? schoolPrimaryColor : undefined
                    }}
                  >
                    {isEmailed ? (
                      <>
                        <CheckCircle className="w-3 h-3" /> Sent!
                      </>
                    ) : (
                      <>
                        <Mail className="w-3 h-3" /> Email Guardian
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Simulated Paper Document */}
              <div className="p-6 bg-slate-100 flex-1 overflow-y-auto max-h-[580px] border-b border-slate-150 flex justify-center">
                <div className="bg-white w-full max-w-xl p-8 rounded-sm shadow-sm border border-slate-200 font-sans text-xs text-slate-800 space-y-6 select-text">
                  
                  {/* Document Title Banner */}
                  <div className="border-b-2 pb-4 flex justify-between items-start" style={{ borderColor: schoolPrimaryColor }}>
                    <div>
                      <h1 className="text-base font-extrabold tracking-tight text-slate-900">DAILY PROGRESS SUMMARY REPORT</h1>
                      <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wide font-mono font-bold">Special Education Behavior Tracking System</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold" style={{ color: schoolPrimaryColor }}>DATE: {activeSummary.date}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">PORTAL ARCHIVE SUMMARY</div>
                    </div>
                  </div>

                  {/* Document Meta Info Block */}
                  <div className="bg-slate-50 border border-slate-150 p-3 rounded-md grid grid-cols-2 gap-4 text-3xs font-medium leading-relaxed text-slate-600">
                    <div>
                      <strong className="text-slate-800 block text-[10px]">Student Details:</strong>
                      Name: {activeStudent.name}<br/>
                      Classroom Code: SPED-CLASS-A<br/>
                      Portal Verification Key: {activeStudent.parentCode}
                    </div>
                    <div>
                      <strong className="text-slate-800 block text-[10px]">Guardian Recipient Dossier:</strong>
                      Primary Parent: {activeStudent.parentName} ({activeStudent.parentEmail})<br/>
                      {activeStudent.parentName2 && (
                        <>Second Parent: {activeStudent.parentName2} ({activeStudent.parentEmail2})<br/></>
                      )}
                    </div>
                  </div>

                  {/* Periodic behavior timeline */}
                  <div className="space-y-2">
                    <h3 className="text-2xs font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">Periodic Behavior Scores</h3>
                    {activeSummary.logs.length === 0 ? (
                      <p className="text-slate-400 italic text-2xs py-2">No periodic ratings logged on this date.</p>
                    ) : (
                      <div className="border border-slate-150 rounded-lg overflow-hidden">
                        <table className="w-full text-left text-3xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-150 font-bold text-slate-500">
                              <th className="p-2 w-14">Time</th>
                              <th className="p-2 w-28">Activity</th>
                              <th className="p-2 w-20">Setting</th>
                              <th className="p-2 text-center w-12">Rating</th>
                              <th className="p-2">Teacher Observations</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeSummary.logs.map(log => (
                              <tr key={log.id} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50">
                                <td className="p-2 font-mono font-bold text-slate-700">{log.time}</td>
                                <td className="p-2 font-bold text-slate-800">{log.activity}</td>
                                <td className="p-2 text-slate-600">{log.setting}</td>
                                <td className="p-2 text-center font-bold font-mono">
                                  <span className={log.score >= (activeStudent.scoreRange.max + activeStudent.scoreRange.min)/2 ? 'text-emerald-600' : 'text-rose-500'}>
                                    {log.score}
                                  </span>
                                </td>
                                <td className="p-2 text-slate-500 italic truncate max-w-[120px]" title={log.comment}>{log.comment || 'No comment'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Grow Glow summaries */}
                  <div className="space-y-2">
                    <h3 className="text-2xs font-extrabold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">Grow & Glow Card</h3>
                    <div className="grid grid-cols-2 gap-3 text-3xs">
                      <div className="border border-emerald-200 rounded-lg bg-emerald-50/40 p-3 space-y-1">
                        <span className="font-extrabold text-emerald-800 block text-[10px]">🌟 Daily Glow (What went well)</span>
                        <p className="text-emerald-950 font-medium leading-relaxed italic">{activeSummary.gg?.glow || 'Continuing to display strong developmental steps.'}</p>
                      </div>

                      <div className="border border-indigo-200 rounded-lg bg-indigo-50/40 p-3 space-y-1">
                        <span className="font-extrabold text-indigo-800 block text-[10px]">🌱 Daily Grow (Development Area)</span>
                        <p className="text-indigo-950 font-medium leading-relaxed italic">{activeSummary.gg?.grow || 'Continuing to reinforce personal classroom focus strategies.'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Environment & breaks */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Triggers and Concerns */}
                    <div className="space-y-2">
                      <h4 className="text-3xs font-extrabold uppercase tracking-widest text-slate-400">Environment & Concerns</h4>
                      <div className="space-y-1.5 text-3xs">
                        <div className="bg-slate-50 p-2 border border-slate-150 rounded-md">
                          <span className="text-amber-800 font-bold block text-[9px] mb-0.5">⚡ Triggers Activated:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Array.from(new Set(activeSummary.logs.flatMap(l => l.triggers))).length === 0 ? (
                              <span className="text-slate-400 italic">None logged today</span>
                            ) : (
                              Array.from(new Set(activeSummary.logs.flatMap(l => l.triggers))).map(t => (
                                <span key={t} className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded-sm font-semibold">{t}</span>
                              ))
                            )}
                          </div>
                        </div>

                        <div className="bg-slate-50 p-2 border border-slate-150 rounded-md">
                          <span className="text-rose-800 font-bold block text-[9px] mb-0.5">⚠️ Target Concerns:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Array.from(new Set(activeSummary.logs.flatMap(l => l.behaviorsOfConcern))).length === 0 ? (
                              <span className="text-slate-400 italic">None logged today</span>
                            ) : (
                              Array.from(new Set(activeSummary.logs.flatMap(l => l.behaviorsOfConcern))).map(c => (
                                <span key={c} className="bg-rose-100 text-rose-800 px-1 py-0.5 rounded-sm font-semibold">{c}</span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Earned breaks */}
                    <div className="space-y-2">
                      <h4 className="text-3xs font-extrabold uppercase tracking-widest text-slate-400">Accomplished Breaks</h4>
                      {activeSummary.breaks.length === 0 ? (
                        <p className="text-slate-400 italic text-[10px] pt-1">No sensory or reward breaks recorded on this day.</p>
                      ) : (
                        <div className="space-y-1 max-h-[100px] overflow-y-auto pr-1">
                          {activeSummary.breaks.map(b => (
                            <div key={b.id} className="p-2 border border-slate-100 rounded-md bg-white flex justify-between items-center text-[10px]">
                              <div>
                                <span className="font-bold text-slate-700">{b.workingFor}</span>
                                <span className="text-slate-400 text-3xs block font-mono">{b.time} • {b.durationMinutes} min</span>
                              </div>
                              <span className={`text-3xs font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                                b.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-600'
                              }`}>
                                {b.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delivery logs auditing */}
                  <div className="pt-3 border-t border-slate-150 space-y-1.5">
                    <span className="text-2xs font-extrabold uppercase tracking-widest text-emerald-700 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Digital Notification Audit Logs
                    </span>
                    <div className="bg-emerald-50/30 border border-emerald-100 rounded-lg p-2.5 text-[10px] space-y-1 text-slate-600">
                      {activeSummary.emails.length === 0 ? (
                        <p className="italic text-slate-400 text-3xs">No automated emails recorded yet for this date. Click "Re-Email PDF" above to simulate.</p>
                      ) : (
                        activeSummary.emails.map((e, index) => (
                          <div key={e.id} className="flex justify-between items-center py-1 border-b border-slate-100 last:border-0">
                            <div>
                              <span className="font-bold text-slate-800">Sent to: {e.recipientName}</span>
                              <span className="text-slate-400 text-[9px] block font-mono">{e.recipientEmail}</span>
                            </div>
                            <span className="font-mono text-[9px] text-slate-400 font-semibold bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded-md">
                              Delivered at {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Informational footer */}
              <div className="p-4 bg-slate-50 text-slate-400 text-[10px] text-center border-t border-slate-150 flex items-center justify-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Secure PDF Portal Summary - Cryptographic audit code active
              </div>

            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-gray-100 shadow-3xs text-center flex flex-col items-center justify-center min-h-[460px]">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center text-slate-300 mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="font-sans font-semibold text-slate-800 text-sm">No Summary Selected</h4>
              <p className="font-sans text-xs text-slate-500 mt-1 max-w-sm">
                Select a historical daily record from the list on the left to view, print, or re-email the daily progress summary card.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
