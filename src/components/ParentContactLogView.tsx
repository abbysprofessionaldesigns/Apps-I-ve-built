import React, { useState } from 'react';
import { Student, ParentContactLog } from '../types';
import { 
  Phone, Users, Mail, MessageSquare, Plus, Trash2, Calendar, Clock, User, FileText, Check 
} from 'lucide-react';

interface ParentContactLogViewProps {
  student: Student;
  logs: ParentContactLog[];
  onAddLog: (logData: Omit<ParentContactLog, 'id' | 'timestamp' | 'teacherName'>) => void;
  onDeleteLog: (id: string) => void;
}

export default function ParentContactLogView({ student, logs, onAddLog, onDeleteLog }: ParentContactLogViewProps) {
  const [type, setType] = useState<'phone' | 'meeting' | 'email' | 'other'>('phone');
  const [notes, setNotes] = useState('');
  const [selectedParent, setSelectedParent] = useState('');
  
  // Prefill dates
  const todayDateStr = new Date().toISOString().split('T')[0];
  const currentTimeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);
  const [contactDate, setContactDate] = useState(todayDateStr);
  const [contactTime, setContactTime] = useState(currentTimeStr);

  const [errorMsg, setErrorMsg] = useState('');

  // Get available parents for the dropdown
  const parentOptions = [
    student.parentName ? { name: student.parentName, role: 'Parent 1' } : null,
    student.parentName2 ? { name: student.parentName2, role: 'Parent 2' } : null
  ].filter((p): p is { name: string; role: string } => p !== null);

  // Default selected parent to parent 1
  React.useEffect(() => {
    if (parentOptions.length > 0 && !selectedParent) {
      setSelectedParent(parentOptions[0].name);
    }
  }, [student, parentOptions, selectedParent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      setErrorMsg('Please enter details of the contact log.');
      return;
    }
    
    // Combine date and time for exact recording if needed, or store them
    const dateFormatted = new Date(`${contactDate}T${contactTime}`).getTime();

    onAddLog({
      studentId: student.id,
      studentName: student.name,
      type,
      parentName: selectedParent || student.parentName || 'Guardian',
      notes: notes.trim(),
      date: contactDate,
      time: contactTime
    });

    setNotes('');
    setErrorMsg('');
  };

  // Filter logs for this student only
  const filteredLogs = logs.filter(log => log.studentId === student.id)
    .sort((a, b) => b.timestamp - a.timestamp);

  const getContactIcon = (type: string) => {
    switch (type) {
      case 'phone': return <Phone className="w-4 h-4 text-sky-600" />;
      case 'meeting': return <Users className="w-4 h-4 text-purple-600" />;
      case 'email': return <Mail className="w-4 h-4 text-emerald-600" />;
      default: return <MessageSquare className="w-4 h-4 text-slate-600" />;
    }
  };

  const getContactBadgeStyle = (type: string) => {
    switch (type) {
      case 'phone': return 'bg-sky-50 text-sky-700 border-sky-100';
      case 'meeting': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'email': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" id="parent-contact-log-view">
      {/* Header card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-2">
              📞 Parent Contact Log for {student.name}
            </h3>
            <p className="font-sans text-xs text-gray-500">Record notes about phone calls, meetings, or emails exchanged with parents</p>
          </div>
          <FileText className="w-5 h-5 text-sky-500" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Contact Type */}
            <div className="space-y-1">
              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">Contact Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full text-xs p-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
              >
                <option value="phone">📞 Phone Call</option>
                <option value="meeting">🤝 In-Person Meeting</option>
                <option value="email">✉️ Email Exchange</option>
                <option value="other">💬 Other Communication</option>
              </select>
            </div>

            {/* Select Parent */}
            <div className="space-y-1">
              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">Guardian Contacted</label>
              <select
                value={selectedParent}
                onChange={(e) => setSelectedParent(e.target.value)}
                className="w-full text-xs p-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
              >
                {parentOptions.length === 0 ? (
                  <option value={student.parentName || 'Guardian'}>{student.parentName || 'Guardian (Parent 1)'}</option>
                ) : (
                  parentOptions.map((p, idx) => (
                    <option key={idx} value={p.name}>
                      {p.name} ({p.role})
                    </option>
                  ))
                )}
                <option value="Both Guardians">Both Guardians</option>
                <option value="Other / Advocate">Other / Advocate</option>
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">Date</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                </div>
                <input
                  type="date"
                  value={contactDate}
                  onChange={(e) => setContactDate(e.target.value)}
                  className="w-full text-xs pl-8 pr-2 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
                />
              </div>
            </div>

            {/* Time */}
            <div className="space-y-1">
              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">Time</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <input
                  type="time"
                  value={contactTime}
                  onChange={(e) => setContactTime(e.target.value)}
                  className="w-full text-xs pl-8 pr-2 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">Contact Notes & Summary</label>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              rows={3}
              placeholder="Record exact details of the discussion, any milestones reached, behavior updates, schedule modifications, or IEP-related questions..."
              className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-medium text-slate-700 placeholder-slate-400 leading-relaxed"
            />
          </div>

          {errorMsg && (
            <p className="text-3xs text-red-600 font-bold font-sans animate-pulse">⚠️ {errorMsg}</p>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-4 py-2 bg-school-primary hover:bg-school-primary-hover text-white rounded-xl text-2xs font-bold flex items-center gap-1.5 shadow-sm hover:shadow-md transition-all duration-250 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save Contact Record
            </button>
          </div>
        </form>
      </div>

      {/* History Feed */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
        <div>
          <h4 className="font-sans font-bold text-slate-800 text-xs">Contact History Feed</h4>
          <p className="font-sans text-3xs text-slate-400 uppercase tracking-widest font-semibold mt-0.5">Chronological record of parent interactions</p>
        </div>

        <div className="space-y-4">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 italic font-sans text-xs bg-slate-50/55 rounded-2xl border border-slate-100">
              No parent contact logs recorded for {student.name} yet. Use the form above to log phone calls, meetings, or email logs.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-3 relative group hover:border-slate-300 hover:bg-slate-50/80 transition-all">
                {/* Delete button (only visible on hover/focus to prevent clutter) */}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to delete this contact record? This cannot be undone.")) {
                      onDeleteLog(log.id);
                    }
                  }}
                  className="absolute top-4 right-4 p-1.5 bg-white text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg border border-slate-200 shadow-3xs opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
                  title="Delete log record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/55 pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-3xs font-bold border flex items-center gap-1.5 ${getContactBadgeStyle(log.type)}`}>
                      {getContactIcon(log.type)}
                      {log.type === 'phone' ? 'Phone Call' : log.type === 'meeting' ? 'Meeting' : log.type === 'email' ? 'Email' : 'Other'}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      Contacted: {log.parentName}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-3xs text-slate-400 font-semibold pr-0 sm:pr-8">
                    <Calendar className="w-3 h-3" /> {log.date} at {log.time}
                  </div>
                </div>

                <div className="font-sans text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {log.notes}
                </div>

                <div className="pt-1.5 flex items-center gap-1.5 text-3xs text-slate-400 font-bold uppercase tracking-wider font-sans">
                  <User className="w-3 h-3 text-slate-400" /> Logged by: {log.teacherName}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
