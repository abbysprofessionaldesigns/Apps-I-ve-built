import { Student, BehaviorLog, GrowGlowDaily, BreakLog, TimerLog } from '../types';

/**
 * Compiles a beautiful, high-contrast print-ready HTML summary report.
 * Place Grow & Glow summaries right under the header and above the scores timeline.
 */
export function compileReportHtml(
  student: Student,
  selectedDate: string,
  logs: BehaviorLog[],
  growGlow: GrowGlowDaily[],
  breaks: BreakLog[],
  timers: TimerLog[],
  classroomCode = 'SPED-CLASS-A'
): string {
  // Extract date-specific records
  const dateLogs = logs
    .filter(l => l.studentId === student.id && l.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  const dateSummary = growGlow.find(g => g.studentId === student.id && g.date === selectedDate);
  const dateBreaks = breaks.filter(b => b.studentId === student.id && b.date === selectedDate);
  const dateTimers = timers.filter(t => t.studentId === student.id && t.date === selectedDate);

  const dateFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const sectionsHtml: string[] = [];

  // 1. Header & Metadata Section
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
          <strong>Classroom Code:</strong> ${classroomCode}<br/>
          <strong>Date Profiled:</strong> ${dateFormatted}<br/>
        </div>
        <div>
          <strong>Primary Guardian:</strong> ${student.parentName}<br/>
          <strong>Guardian Contact:</strong> ${student.parentEmail} ${student.parentPhone ? `| ${student.parentPhone}` : ''}<br/>
          <strong>Status:</strong> ${student.isAbsent ? '<span style="color:#EF4444; font-weight:bold;">ABSENT</span>' : 'ACTIVE'}<br/>
        </div>
      </div>
    </div>
  `);

  // 2. Grow & Glow Section (PLACED UNDER HEADER AND ABOVE SCORES)
  sectionsHtml.push(`
    <div class="section">
      <h2 class="section-title">Daily Grow & Glow Spotlight</h2>
      <div style="display: flex; gap: 20px;">
        <div style="flex: 1; border: 1px solid #10B981; border-radius: 8px; background: #ECFDF5; padding: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #065F46; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌟 Something Done Nicely (Glow)</h3>
          <p style="margin: 0; font-size: 12px; color: #064E3B; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.glow || 'Not finalized yet for this date.'}</p>
        </div>
        <div style="flex: 1; border: 1px solid #6366F1; border-radius: 8px; background: #EEF2FF; padding: 15px;">
          <h3 style="margin: 0 0 10px 0; color: #3730A3; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌱 Continuous Improvement (Grow)</h3>
          <p style="margin: 0; font-size: 12px; color: #312E81; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.grow || 'Not finalized yet for this date.'}</p>
        </div>
      </div>
    </div>
  `);

  // 3. Periodic Rating Timeline (Scores)
  const logsRows = dateLogs.length > 0 
    ? dateLogs.map(log => `
        <tr>
          <td><strong>${log.time}</strong></td>
          <td>${log.activity}</td>
          <td>${log.setting}</td>
          <td style="text-align: center; font-weight: bold; color: ${log.score >= (student.scoreRange.max + student.scoreRange.min)/2 ? '#0EA5E9' : '#EF4444'}">${log.score}</td>
          <td>${log.comment || '<span style="color:#94A3B8; font-style:italic;">No comment logged.</span>'}</td>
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

  // 4. Triggers and Behaviors of concern (Environmental summary)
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

  // 5. Breaks Logged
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

  // 6. Timers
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

  // 7. Accommodations Plan
  sectionsHtml.push(`
    <div class="section">
      <h2 class="section-title">Active Classroom Accommodations Plan</h2>
      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px;">
        <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.6;">
          ${student.accommodations.length > 0 ? student.accommodations.map(a => `<li>${a}</li>`).join('') : '<li>No accommodations listed</li>'}
        </ul>
      </div>
    </div>
  `);

  // 8. Signatures & Audits
  const parentSigned = !!dateSummary?.parentSignature;
  const parentSigned2 = !!dateSummary?.parentSignature2;
  const signatureSectionHtml = `
    <div style="margin-top: 40px; display: flex; flex-direction: column; gap: 20px; border-top: 1px dashed #CBD5E1; padding-top: 30px; page-break-inside: avoid;">
      <div style="display: flex; justify-content: space-between;">
        <div style="width: 45%;">
          <div style="border-bottom: 1px solid #64748B; height: 40px; display: flex; align-items: flex-end; justify-content: center; font-family: 'Georgia', serif; font-style: italic; color: #475569; font-size: 15px;">
            ${dateSummary?.finalized ? 'Lead Educator' : ''}
          </div>
          <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">
            Teacher Signature & Review ${dateSummary?.finalizedAt ? `(Finalized ${dateSummary.finalizedAt})` : '(Draft Stage)'}
          </div>
        </div>
        <div style="width: 45%;">
          <div style="border-bottom: 1px solid #64748B; height: 40px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
            ${parentSigned ? `
              <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 24px; color: #0EA5E9; transform: rotate(-2deg); line-height: 1;">
                ${dateSummary.parentSignature}
              </div>
              <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-top: 2px;">
                🛡️ VERIFIED DIGITAL SIGNATURE G1 (${new Date(dateSummary.parentSignedAt!).toLocaleDateString()})
              </div>
            ` : `
              <div style="color: #94A3B8; font-style: italic; font-size: 11px; margin-bottom: 5px;">Pending Guardian 1 Signature</div>
            `}
          </div>
          <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">
            Parent / Guardian 1 Signature ${parentSigned ? `(Signed ${new Date(dateSummary.parentSignedAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})` : ''}
          </div>
        </div>
      </div>

      ${student.parentName2 ? `
      <div style="display: flex; justify-content: flex-end;">
        <div style="width: 45%;">
          <div style="border-bottom: 1px solid #64748B; height: 40px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
            ${parentSigned2 ? `
              <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 24px; color: #0EA5E9; transform: rotate(-2deg); line-height: 1;">
                ${dateSummary.parentSignature2}
              </div>
              <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-top: 2px;">
                🛡️ VERIFIED DIGITAL SIGNATURE G2 (${new Date(dateSummary.parentSignedAt2!).toLocaleDateString()})
              </div>
            ` : `
              <div style="color: #94A3B8; font-style: italic; font-size: 11px; margin-bottom: 5px;">Pending Guardian 2 Signature</div>
            `}
          </div>
          <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">
            Parent / Guardian 2 Signature (${student.parentName2}) ${parentSigned2 ? `(Signed ${new Date(dateSummary.parentSignedAt2!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})` : ''}
          </div>
        </div>
      </div>
      ` : ''}
    </div>
  `;
  sectionsHtml.push(signatureSectionHtml);

  // Return complete document HTML
  return `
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
      </body>
    </html>
  `;
}

/**
 * Triggers a browser download of the compiled HTML Progress Summary file.
 */
export function downloadReportFile(
  student: Student,
  selectedDate: string,
  logs: BehaviorLog[],
  growGlow: GrowGlowDaily[],
  breaks: BreakLog[],
  timers: TimerLog[],
  classroomCode = 'SPED-CLASS-A'
) {
  const htmlContent = compileReportHtml(student, selectedDate, logs, growGlow, breaks, timers, classroomCode);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${student.name.replace(/\s+/g, '_')}_Progress_Summary_${selectedDate}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Compiles and downloads a single consolidated file containing ALL historic reports.
 */
export function downloadAllReportsFile(
  student: Student,
  availableDates: string[],
  logs: BehaviorLog[],
  growGlow: GrowGlowDaily[],
  breaks: BreakLog[],
  timers: TimerLog[],
  classroomCode = 'SPED-CLASS-A'
) {
  if (availableDates.length === 0) return;

  const styleBlock = `
    <style>
      body {
        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
        color: #1E293B;
        line-height: 1.4;
        margin: 40px;
        background-color: #ffffff;
      }
      .report-page {
        page-break-after: always;
        margin-bottom: 50px;
        border-bottom: 3px double #0EA5E9;
        padding-bottom: 40px;
      }
      .report-page:last-child {
        page-break-after: avoid;
        border-bottom: none;
        padding-bottom: 0;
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
  `;

  const pagesHtml = availableDates.map(selectedDate => {
    // Extract date-specific records
    const dateLogs = logs
      .filter(l => l.studentId === student.id && l.date === selectedDate)
      .sort((a, b) => a.time.localeCompare(b.time));

    const dateSummary = growGlow.find(g => g.studentId === student.id && g.date === selectedDate);
    const dateBreaks = breaks.filter(b => b.studentId === student.id && b.date === selectedDate);
    const dateTimers = timers.filter(t => t.studentId === student.id && t.date === selectedDate);

    const dateFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const isAbsent = student.isAbsent; // Simple lookup

    const logsRows = dateLogs.length > 0 
      ? dateLogs.map(log => `
          <tr>
            <td><strong>${log.time}</strong></td>
            <td>${log.activity}</td>
            <td>${log.setting}</td>
            <td style="text-align: center; font-weight: bold; color: ${log.score >= (student.scoreRange.max + student.scoreRange.min)/2 ? '#0EA5E9' : '#EF4444'}">${log.score}</td>
            <td>${log.comment || '<span style="color:#94A3B8; font-style:italic;">No comment logged.</span>'}</td>
          </tr>
        `).join('')
      : '<tr><td colspan="5" style="text-align:center; color:#64748B; padding:15px;">No periodic behavior scores logged for this day.</td></tr>';

    const allTrigs = Array.from(new Set(dateLogs.flatMap(l => l.triggers)));
    const allCons = Array.from(new Set(dateLogs.flatMap(l => l.behaviorsOfConcern)));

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

    const parentSigned = !!dateSummary?.parentSignature;

    return `
      <div class="report-page">
        ${isAbsent ? `
          <div style="position: absolute; top: 30%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 80px; font-weight: 900; color: rgba(239, 68, 68, 0.08); border: 12px solid rgba(239, 68, 68, 0.08); padding: 15px 40px; border-radius: 16px; pointer-events: none; text-transform: uppercase; letter-spacing: 8px; font-family: sans-serif;">ABSENT</div>
        ` : ''}

        <!-- Header -->
        <div class="header">
          <div style="display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #0EA5E9; padding-bottom: 15px;">
            <div>
              <h1 style="margin: 0; color: #0F172A; font-size: 24px;">Daily Progress Summary Report</h1>
              <p style="margin: 5px 0 0 0; color: #64748B; font-size: 13px;">Special Education Behavior Tracking System</p>
            </div>
            <div style="text-align: right;">
              <div style="font-weight: bold; font-size: 14px; color: #0EA5E9;">Date: ${selectedDate}</div>
              <div style="font-size: 12px; color: #64748B;">Compiled Archive Summary</div>
            </div>
          </div>
          
          <div class="meta-grid">
            <div>
              <strong>Student Name:</strong> ${student.name}<br/>
              <strong>Classroom Code:</strong> ${classroomCode}<br/>
              <strong>Date Profiled:</strong> ${dateFormatted}<br/>
            </div>
            <div>
              <strong>Primary Guardian:</strong> ${student.parentName}<br/>
              <strong>Guardian Contact:</strong> ${student.parentEmail}<br/>
              <strong>Status:</strong> ${isAbsent ? 'ABSENT' : 'ACTIVE'}<br/>
            </div>
          </div>
        </div>

        <!-- Grow & Glow under Header -->
        <div class="section">
          <h2 class="section-title">Daily Grow & Glow Spotlight</h2>
          <div style="display: flex; gap: 20px;">
            <div style="flex: 1; border: 1px solid #10B981; border-radius: 8px; background: #ECFDF5; padding: 15px;">
              <h3 style="margin: 0 0 10px 0; color: #065F46; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌟 Something Done Nicely (Glow)</h3>
              <p style="margin: 0; font-size: 12px; color: #064E3B; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.glow || 'Not finalized yet for this date.'}</p>
            </div>
            <div style="flex: 1; border: 1px solid #6366F1; border-radius: 8px; background: #EEF2FF; padding: 15px;">
              <h3 style="margin: 0 0 10px 0; color: #3730A3; font-size: 14px; display: flex; align-items: center; gap: 5px;">🌱 Continuous Improvement (Grow)</h3>
              <p style="margin: 0; font-size: 12px; color: #312E81; line-height: 1.5; white-space: pre-wrap;">${dateSummary?.grow || 'Not finalized yet for this date.'}</p>
            </div>
          </div>
        </div>

        <!-- Scores Timeline -->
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

        <!-- Triggers and behaviors -->
        <div class="section">
          <h2 class="section-title">Environmental Antecedents & Behaviors</h2>
          <div style="display: flex; gap: 20px;">
            <div style="flex: 1; border: 1px solid #F59E0B; border-radius: 8px; background: #FFFBEB; padding: 12px;">
              <h4 style="margin: 0 0 8px 0; color: #92400E; font-size: 13px;">⚡ Antecedent Triggers</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #78350F;">
                ${allTrigs.length > 0 ? allTrigs.map(t => `<li>${t}</li>`).join('') : '<li>No triggers triggered today</li>'}
              </ul>
            </div>
            <div style="flex: 1; border: 1px solid #EF4444; border-radius: 8px; background: #FEF2F2; padding: 12px;">
              <h4 style="margin: 0 0 8px 0; color: #991B1B; font-size: 13px;">⚠️ Behaviors of Concern</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #7F1D1D;">
                ${allCons.length > 0 ? allCons.map(c => `<li>${c}</li>`).join('') : '<li>No behaviors of concern recorded today</li>'}
              </ul>
            </div>
          </div>
        </div>

        <!-- Breaks -->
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

        <!-- Timers -->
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

        <!-- Accommodations -->
        <div class="section">
          <h2 class="section-title">Active Classroom Accommodations Plan</h2>
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px;">
            <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #475569; line-height: 1.6;">
              ${student.accommodations.length > 0 ? student.accommodations.map(a => `<li>${a}</li>`).join('') : '<li>No accommodations listed</li>'}
            </ul>
          </div>
        </div>

        <!-- Signatures -->
        <div style="margin-top: 40px; display: flex; justify-content: space-between; border-top: 1px dashed #CBD5E1; padding-top: 30px; page-break-inside: avoid;">
          <div style="width: 45%;">
            <div style="border-bottom: 1px solid #64748B; height: 40px; display: flex; align-items: flex-end; justify-content: center; font-family: 'Georgia', serif; font-style: italic; color: #475569; font-size: 15px;">
              Lead Educator
            </div>
            <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">
              Teacher Signature & Review (Finalized ${dateSummary?.finalizedAt || 'Classroom Team'})
            </div>
          </div>
          <div style="width: 45%;">
            <div style="border-bottom: 1px solid #64748B; height: 40px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;">
              ${parentSigned ? `
                <div style="font-family: 'Brush Script MT', 'cursive', 'Georgia', serif; font-size: 24px; color: #0EA5E9; transform: rotate(-2deg); line-height: 1;">
                  ${dateSummary!.parentSignature}
                </div>
                <div style="font-size: 8px; color: #10B981; font-family: monospace; text-transform: uppercase; margin-top: 2px;">
                  🛡️ VERIFIED DIGITAL SIGNATURE (${new Date(dateSummary!.parentSignedAt!).toLocaleDateString()})
                </div>
              ` : `
                <div style="color: #94A3B8; font-style: italic; font-size: 11px; margin-bottom: 5px;">Pending Guardian Signature</div>
              `}
            </div>
            <div style="font-size: 11px; color: #64748B; margin-top: 5px; text-align: center;">
              Parent / Guardian Signature ${parentSigned ? `(Signed ${new Date(dateSummary!.parentSignedAt!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})})` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('\n');

  const fullHtml = `
    <html>
      <head>
        <title>Consolidated Progress Archive - ${student.name}</title>
        ${styleBlock}
      </head>
      <body>
        <div style="text-align: center; margin-bottom: 60px; padding: 40px; border: 2px solid #0EA5E9; border-radius: 12px; background: #F0F9FF; page-break-after: always;">
          <h1 style="margin: 0; color: #0F172A; font-size: 28px;">Complete Compiled Progress Archive</h1>
          <p style="margin: 10px 0 0 0; color: #64748B; font-size: 14px;">Special Education Behavior Tracking Historical File</p>
          <div style="margin-top: 30px; font-size: 12px; text-align: left; display: inline-block; max-width: 400px; background: white; padding: 20px; border-radius: 8px; border: 1px solid #E2E8F0;">
            <strong>Student Name:</strong> ${student.name}<br/>
            <strong>Classroom Code:</strong> ${classroomCode}<br/>
            <strong>Total Reports Compiled:</strong> ${availableDates.length}<br/>
            <strong>Available Dates:</strong> ${availableDates.join(', ')}<br/>
            <strong>Archive Compilation Stamp:</strong> ${new Date().toLocaleString()}
          </div>
          <p style="margin-top: 40px; font-size: 12px; color: #0EA5E9; font-weight: bold;">scroll down or print this document to review individual daily reports.</p>
        </div>
        ${pagesHtml}
      </body>
    </html>
  `;

  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${student.name.replace(/\s+/g, '_')}_COMPLETE_ARCHIVE.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function escapeCsvValue(val: any): string {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadBehaviorLogsCsv(student: Student, logs: BehaviorLog[]) {
  const studentLogs = logs
    .filter(l => l.studentId === student.id)
    .sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });

  const headers = ['Log ID', 'Date', 'Time', 'Student Name', 'Activity', 'Setting', 'Score', 'Triggers', 'Behaviors of Concern', 'Comments', 'Parent Replies Count'];
  const rows = studentLogs.map(log => [
    log.id,
    log.date,
    log.time,
    student.name,
    log.activity,
    log.setting,
    log.score,
    log.triggers.join(' | '),
    log.behaviorsOfConcern.join(' | '),
    log.comment || '',
    log.parentReplies ? log.parentReplies.length : 0
  ]);

  const csvContent = [headers.map(escapeCsvValue).join(','), ...rows.map(row => row.map(escapeCsvValue).join(','))].join('\n');
  triggerCsvDownload(csvContent, `${student.name.replace(/\s+/g, '_')}_Behavior_Logs.csv`);
}

export function downloadGrowGlowCsv(student: Student, growGlow: GrowGlowDaily[]) {
  const studentGG = growGlow
    .filter(g => g.studentId === student.id)
    .sort((a, b) => a.date.localeCompare(b.date));

  const headers = ['Date', 'Student Name', 'Glow (Done Nicely)', 'Grow (Improvement)', 'Finalized', 'Finalized At', 'Parent Signature 1', 'Signed At 1', 'Parent Signature 2', 'Signed At 2'];
  const rows = studentGG.map(gg => [
    gg.date,
    student.name,
    gg.glow,
    gg.grow,
    gg.finalized ? 'Yes' : 'No',
    gg.finalizedAt || '',
    gg.parentSignature || '',
    gg.parentSignedAt ? new Date(gg.parentSignedAt).toLocaleString() : '',
    gg.parentSignature2 || '',
    gg.parentSignedAt2 ? new Date(gg.parentSignedAt2).toLocaleString() : ''
  ]);

  const csvContent = [headers.map(escapeCsvValue).join(','), ...rows.map(row => row.map(escapeCsvValue).join(','))].join('\n');
  triggerCsvDownload(csvContent, `${student.name.replace(/\s+/g, '_')}_Grow_Glow_Summaries.csv`);
}

export function downloadBreaksCsv(student: Student, breaks: BreakLog[]) {
  const studentBreaks = breaks
    .filter(b => b.studentId === student.id)
    .sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });

  const headers = ['Break ID', 'Date', 'Time Started', 'Student Name', 'Working For', 'Target Criterion', 'Duration (Minutes)', 'Status', 'Completed At'];
  const rows = studentBreaks.map(b => [
    b.id,
    b.date,
    b.time,
    student.name,
    b.workingFor,
    b.condition,
    b.durationMinutes,
    b.status,
    b.completedAt || ''
  ]);

  const csvContent = [headers.map(escapeCsvValue).join(','), ...rows.map(row => row.map(escapeCsvValue).join(','))].join('\n');
  triggerCsvDownload(csvContent, `${student.name.replace(/\s+/g, '_')}_Break_Logs.csv`);
}

export function downloadTimersCsv(student: Student, timers: TimerLog[]) {
  const studentTimers = timers
    .filter(t => t.studentId === student.id)
    .sort((a, b) => a.timestamp - b.timestamp);

  const headers = ['Timer ID', 'Date', 'Time', 'Student Name', 'Category', 'Focus Context Name', 'Duration (Seconds)', 'Duration (Formatted)'];
  const rows = studentTimers.map(t => {
    const dateObj = new Date(t.timestamp);
    const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const mins = Math.floor(t.durationSeconds / 60);
    const secs = t.durationSeconds % 60;
    const formatted = `${mins}m ${secs}s`;
    return [
      t.id,
      t.date,
      timeStr,
      student.name,
      t.category,
      t.label || '',
      t.durationSeconds,
      formatted
    ];
  });

  const csvContent = [headers.map(escapeCsvValue).join(','), ...rows.map(row => row.map(escapeCsvValue).join(','))].join('\n');
  triggerCsvDownload(csvContent, `${student.name.replace(/\s+/g, '_')}_Observation_Timers.csv`);
}

function triggerCsvDownload(csvContent: string, fileName: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
