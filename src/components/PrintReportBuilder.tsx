import React, { useState } from 'react';
import { Student, BehaviorLog, GrowGlowDaily, BreakLog, TimerLog, EmailSimulation } from '../types';
import { Printer, Mail, Calendar, CheckSquare, Square, FileText, ArrowRight, Check, AlertCircle, Download, FolderDown, FileSpreadsheet } from 'lucide-react';
import { 
  downloadReportFile, 
  downloadAllReportsFile,
  downloadBehaviorLogsCsv,
  downloadGrowGlowCsv,
  downloadBreaksCsv,
  downloadTimersCsv
} from '../utils/reportDownloader';

interface PrintProps {
  student: Student;
  logs: BehaviorLog[];
  growGlow: GrowGlowDaily[];
  breaks: BreakLog[];
  timers: TimerLog[];
  onTriggerEmailSimulation: (studentId: string, dateStr: string, customizedSections: string[]) => void;
}

export default function PrintReportBuilder({ student, logs, growGlow, breaks, timers, onTriggerEmailSimulation }: PrintProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  const [sections, setSections] = useState({
    header: true,
    scores: true,
    triggers: true,
    growGlow: true,
    accommodations: true,
    breaks: true,
    timers: true,
    guardianSignature: true
  });

  const [isEmailed, setIsEmailed] = useState(false);

  // Toggle a single printable section
  const toggleSection = (sec: keyof typeof sections) => {
    setSections(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  // Extract date-specific data
  const dateLogs = logs
    .filter(l => l.studentId === student.id && l.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  const dateSummary = growGlow.find(g => g.studentId === student.id && g.date === selectedDate);
  const dateBreaks = breaks.filter(b => b.studentId === student.id && b.date === selectedDate);
  const dateTimers = timers.filter(t => t.studentId === student.id && t.date === selectedDate);

  // Get unique list of dates in the logs to offer historic printing
  const availableDates = Array.from(new Set([
    ...logs.filter(l => l.studentId === student.id).map(l => l.date),
    ...growGlow.filter(g => g.studentId === student.id).map(g => g.date)
  ])).sort((a, b) => b.localeCompare(a));

  const handlePrint = () => {
    // We create a temporary printing frame styled like a real PDF summary sheet
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const sectionsHtml = [];

    // Header section
    if (sections.header) {
      sectionsHtml.push(`
        <div class="header">
          <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #0EA5E9; padding-bottom: 15px;">
            <div>
              <h1 style="margin: 0; color: #0F172A; font-size: 24px;">Daily Progress Summary Report</h1>
              <p style="margin: 5px 0 0 0; color: #64748B; font-size: 13px;">Special Education Behavior Tracking System</p>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: bold; font-size: 14px; color: #0EA5E9;">Date: ${selectedDate}</div>
              <div style="font-size: 12px; color: #64748B;">Generated: ${new Date().toLocaleDateString()}</div>
            </div>
          </div>
          
          <div class="meta-grid">
            <div>
              <strong>Student Name:</strong> ${student.name}<br/>
              <strong>Classroom Code:</strong> SPED-CLASS-A<br/>
            </div>
            <div>
              <strong>Guardian:</strong> ${student.parentName}<br/>
              <strong>Guardian Email:</strong> ${student.parentEmail}<br/>
            </div>
          </div>
        </div>
      `);
    }

    // Grow & Glow Section (PLACED UNDER HEADER AND ABOVE SCORES)
    if (sections.growGlow) {
      sectionsHtml.push(`
        <div class="section">
          <h2 class="section-title">Grow & Glow Summaries</h2>
          <div style="display: flex; gap: 20px;">
            <div style="flex: 1; border: 1px solid #10B981; border-radius: 8px; background: #ECFDF5; padding: 15px;">
              <h3 style="margin: 0 0 10px 0; color: #065F46; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌟 Something Done Nicely (Glow)</h3>
              <p style="margin: 0; font-size: 12px; color: #064E3B; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.glow || 'Not inputed yet for this date.'}</p>
            </div>
            <div style="flex: 1; border: 1px solid #6366F1; border-radius: 8px; background: #EEF2FF; padding: 15px;">
              <h3 style="margin: 0 0 10px 0; color: #3730A3; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌱 Continuous Improvement (Grow)</h3>
              <p style="margin: 0; font-size: 12px; color: #312E81; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.grow || 'Not inputed yet for this date.'}</p>
            </div>
          </div>
        </div>
      `);
    }

    // Scores & Timeline Section
    if (sections.scores) {
      const logsRows = dateLogs.length > 0 
        ? dateLogs.map(log => `
            <tr>
              <td><strong>${log.time}</strong></td>
              <td>${log.activity}</td>
              <td>${log.setting}</td>
              <td style="text-align: center; font-weight: bold; color: ${log.score >= (student.scoreRange.max + student.scoreRange.min)/2 ? '#0EA5E9' : '#EF4444'}">${log.score}</td>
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
    }

    // Triggers and Behaviors of concern (Environmental summary)
    if (sections.triggers) {
      const allTrigs = Array.from(new Set(dateLogs.flatMap(l => l.triggers)));
      const allCons = Array.from(new Set(dateLogs.flatMap(l => l.behaviorsOfConcern)));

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
    }

    // Breaks logged Section
    if (sections.breaks) {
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
    }

    // Active Timer observation summaries
    if (sections.timers) {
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
    }

    // Active Accommodations summary
    if (sections.accommodations) {
      sectionsHtml.push(`
        <div class="section">
          <h2 class="section-title">Active Classroom Accommodations Plan</h2>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px;">
            <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.6;">
              ${student.accommodations.map(a => `<li>${a}</li>`).join('')}
            </ul>
          </div>
        </div>
      `);
    }

    // Signatures / Guardian review
    if (sections.guardianSignature) {
      const parentSigned = !!dateSummary?.parentSignature;
      const parentSigned2 = !!dateSummary?.parentSignature2;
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
                    ${dateSummary.parentSignature}
                  </div>
                  <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-bottom: 2px;">
                    🛡️ VERIFIED DIGITAL SIGNATURE (G1)
                  </div>
                ` : ''}
              </div>
              <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Parent / Guardian 1 Signature</div>
            </div>
          </div>

          ${student.parentName2 ? `
          <div style="display: flex; justify-content: flex-end;">
            <div style="width: 45%;">
              <div style="border-bottom: 1px solid #64748B; height: 35px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
                ${parentSigned2 ? `
                  <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 20px; color: #0EA5E9; line-height: 1; transform: rotate(-2deg); margin-bottom: 3px;">
                    ${dateSummary.parentSignature2}
                  </div>
                  <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-bottom: 2px;">
                    🛡️ VERIFIED DIGITAL SIGNATURE (G2)
                  </div>
                ` : ''}
              </div>
              <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">Parent / Guardian 2 Signature (${student.parentName2})</div>
            </div>
          </div>
          ` : ''}
        </div>
      `);
    }

    // Complete HTML structure
    printWindow.document.write(`
      <html>
        <head>
          <title>${student.name} - Progress Report (${selectedDate})</title>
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
              color: #0EA5E9;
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
          ${student.isAbsent ? `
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

  const handleEmailSimulation = () => {
    setIsEmailed(true);
    // Build list of configured sections for simulation logger
    const activeSections = Object.entries(sections)
      .filter(([, v]) => v)
      .map(([k]) => k);
    onTriggerEmailSimulation(student.id, selectedDate, activeSections);
    setTimeout(() => {
      setIsEmailed(false);
    }, 4000);
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
      
      {/* Date selector header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 gap-4">
        <div>
          <h3 className="font-sans font-medium text-slate-800 text-base">Progress Summary Generator</h3>
          <p className="font-sans text-xs text-gray-500">Customize, compile, print, or dispatch automatic guardian summaries</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <select
            className="text-xs font-semibold px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden bg-white"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          >
            {/* If today is not in availableDates, include it first */}
            {!availableDates.includes(new Date().toISOString().split('T')[0]) && (
              <option value={new Date().toISOString().split('T')[0]}>
                Today ({new Date().toLocaleDateString()})
              </option>
            )}
            {availableDates.map(d => (
              <option key={d} value={d}>
                {d === new Date().toISOString().split('T')[0] ? 'Today' : d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Layout Customization Checkboxes */}
        <div className="lg:col-span-5 space-y-4">
          <span className="block text-3xs font-bold uppercase tracking-wider text-gray-400">Configure Section Inclusion</span>
          
          <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-100">
            {Object.entries(sections).map(([key, val]) => {
              const label = key
                .replace(/([A-Z])/g, ' $1')
                .replace(/^./, str => str.toUpperCase());
              
              return (
                <button
                  key={key}
                  onClick={() => toggleSection(key as any)}
                  className="w-full flex items-center justify-between text-xs py-2 px-3 hover:bg-white rounded-lg transition-colors group text-left"
                >
                  <span className="font-sans text-slate-700 font-medium">{label}</span>
                  {val ? (
                    <CheckSquare className="w-4.5 h-4.5 text-sky-500 transition-transform group-hover:scale-105" />
                  ) : (
                    <Square className="w-4.5 h-4.5 text-slate-300 transition-transform group-hover:scale-105" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3.5 bg-sky-50 border border-sky-100/50 rounded-xl flex gap-2 text-2xs text-sky-700">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5 text-sky-500" />
            <p className="leading-relaxed">
              Generating printable summaries allows physical copy handovers, file backups, or direct email attachments. Printouts automatically compile as clean, single or double-page high-contrast documents fit for filing.
            </p>
          </div>
        </div>

        {/* Right Column: Visual Print Sheet Preview & Primary Dispatch Buttons */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-100 p-6 rounded-2xl flex flex-col items-center justify-between min-h-[360px] text-center">
          
          {/* Print Icon / Info */}
          <div className="my-auto space-y-3">
            <div className="w-14 h-14 bg-white shadow-xs rounded-2xl flex items-center justify-center text-sky-500 mx-auto border border-slate-100">
              <FileText className="w-7 h-7" />
            </div>
            
            <div className="max-w-sm">
              <h4 className="font-sans font-semibold text-slate-800 text-sm">
                PDF Document ready
              </h4>
              <p className="font-sans text-xs text-slate-500 mt-1">
                A highly organized student summary for <strong>{student.name}</strong> on <strong>{selectedDate}</strong> can be built immediately.
              </p>
              
              {/* Highlight active stats */}
              <div className="flex justify-center gap-4 mt-4 text-3xs font-mono text-slate-400 bg-white px-4 py-2 border border-slate-100 rounded-lg">
                <span>Timeline Logs: {dateLogs.length}</span>
                <span>•</span>
                <span>Daily summary: {dateSummary ? 'Ready' : 'Incomplete'}</span>
                <span>•</span>
                <span>Earned breaks: {dateBreaks.length}</span>
              </div>
            </div>
          </div>

          {/* Core Action buttons */}
          <div className="w-full flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 bg-slate-50">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-500" /> Print Summary Document
            </button>

            <button
              onClick={handleEmailSimulation}
              disabled={isEmailed}
              className={`flex-1 py-2.5 font-sans text-xs font-semibold rounded-xl text-white shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isEmailed ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-sky-500 hover:bg-sky-600'
              }`}
            >
              {isEmailed ? (
                <>
                  <Check className="w-4 h-4 animate-bounce" /> Report Emailed!
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" /> Email PDF to Guardians
                </>
              )}
            </button>
          </div>

          {/* Download options */}
          <div className="w-full grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-slate-100 bg-slate-50">
            <button
              onClick={() => downloadReportFile(student, selectedDate, logs, growGlow, breaks, timers)}
              className="py-2 px-3 bg-white hover:bg-slate-100 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-3xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="Download clean HTML/PDF file for this date"
            >
              <Download className="w-4 h-4 text-slate-500" /> Download Daily Report
            </button>
            <button
              onClick={() => downloadAllReportsFile(student, availableDates, logs, growGlow, breaks, timers)}
              className="py-2 px-3 bg-sky-50 hover:bg-sky-100 text-sky-700 font-sans text-xs font-semibold rounded-xl border border-sky-100 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="Download all historical summaries in a single file"
            >
              <FolderDown className="w-4 h-4 text-sky-500" /> Download All Archive
            </button>
          </div>

          {/* CSV Spreadsheet Exports */}
          <div className="w-full mt-4 pt-4 border-t border-slate-150">
            <h4 className="font-sans font-bold text-slate-800 text-[10px] uppercase tracking-wider mb-2.5 flex items-center gap-1.5 px-0.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Export Raw Datasets (CSV)
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => downloadBehaviorLogsCsv(student, logs)}
                className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-3xs flex items-center justify-start gap-1.5 transition-all cursor-pointer"
                title="Download all periodic behavior rating scores as flat CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Behavior Ratings
              </button>
              <button
                onClick={() => downloadGrowGlowCsv(student, growGlow)}
                className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-3xs flex items-center justify-start gap-1.5 transition-all cursor-pointer"
                title="Download daily Grow & Glow summaries as flat CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" /> Grow & Glow
              </button>
              <button
                onClick={() => downloadBreaksCsv(student, breaks)}
                className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-3xs flex items-center justify-start gap-1.5 transition-all cursor-pointer"
                title="Download accomplishment break logs as flat CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" /> Reward Breaks
              </button>
              <button
                onClick={() => downloadTimersCsv(student, timers)}
                className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-xl border border-slate-200 shadow-3xs flex items-center justify-start gap-1.5 transition-all cursor-pointer"
                title="Download focus & behavior timer records as flat CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-rose-600" /> Observation Timers
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
