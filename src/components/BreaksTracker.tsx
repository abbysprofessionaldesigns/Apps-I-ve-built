import React, { useState } from 'react';
import { BreakLog, Student } from '../types';
import { Plus, Check, Clock, Gift, Flame, Trophy, Trash2, Calendar } from 'lucide-react';

interface BreaksProps {
  student: Student;
  breakLogs: BreakLog[];
  onAddBreak: (workingFor: string, condition: string, durationMinutes: number, timeStr?: string, status?: 'pending' | 'completed', completedAt?: string) => void;
  onCompleteBreak: (breakId: string, completedTimeStr: string) => void;
  onDeleteBreak: (breakId: string) => void;
}

export default function BreaksTracker({ student, breakLogs, onAddBreak, onCompleteBreak, onDeleteBreak }: BreaksProps) {
  const [workingFor, setWorkingFor] = useState('');
  const [condition, setCondition] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [customTime, setCustomTime] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Filter logs for this student
  const studentBreaks = breakLogs.filter((b) => b.studentId === student.id);
  const pendingBreaks = studentBreaks.filter((b) => b.status === 'pending');
  const completedBreaks = studentBreaks.filter((b) => b.status === 'completed');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workingFor.trim() || !condition.trim()) return;

    // Prefill time if empty
    const now = new Date();
    const currentHrs = String(now.getHours()).padStart(2, '0');
    const currentMins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = customTime || `${currentHrs}:${currentMins}`;

    onAddBreak(workingFor, condition, durationMinutes, timeStr);
    
    // Reset form
    setWorkingFor('');
    setCondition('');
    setDurationMinutes(5);
    setCustomTime('');
    setIsAdding(false);
  };

  const handleQuickAdd = (reward: string, cond: string, duration: number) => {
    const now = new Date();
    const currentHrs = String(now.getHours()).padStart(2, '0');
    const currentMins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${currentHrs}:${currentMins}`;
    onAddBreak(reward, cond, duration, timeStr);
  };

  const markCompleted = (breakId: string) => {
    const now = new Date();
    const currentHrs = String(now.getHours()).padStart(2, '0');
    const currentMins = String(now.getMinutes()).padStart(2, '0');
    onCompleteBreak(breakId, `${currentHrs}:${currentMins}`);
  };

  return (
    <div className="space-y-6">
      {/* Overview Intro card */}
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50 p-4 rounded-2xl border border-sky-100 flex items-start gap-3">
        <div className="p-2 bg-white rounded-lg shadow-2xs text-sky-500">
          <Trophy className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm">Reward-Break Integration</h3>
          <p className="font-sans text-xs text-slate-600 mt-0.5 leading-relaxed">
            Configure reinforcement parameters for <strong>{student.name}</strong>. Log what they are working for, the focus condition, and verify when the target was successfully earned.
          </p>
        </div>
      </div>

      {/* Grid: Form (left) & Active Trackers (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form to Add Tracker */}
        <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
            <h4 className="font-sans font-medium text-slate-800 text-sm">Configure New Break Target</h4>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-2xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Student is Working For...
              </label>
              <input
                type="text"
                required
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                placeholder="e.g. Toy bin, iPad bubble app, sensory swing"
                value={workingFor}
                onChange={(e) => setWorkingFor(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-2xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Condition to Earn Break
              </label>
              <input
                type="text"
                required
                className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                placeholder="e.g. Complete math folder, attend to task for 5 mins"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-2xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Break Duration (mins)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-2xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Start Time (Optional)
                </label>
                <input
                  type="text"
                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                  placeholder="Leave empty for now"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-medium rounded-lg shadow-xs flex items-center justify-center gap-1 transition-colors"
            >
              <Plus className="w-4 h-4" /> Start Break Goal
            </button>
          </form>

          {/* Quick presets */}
          <div className="pt-3 border-t border-gray-100">
            <span className="block text-3xs font-bold uppercase text-gray-400 tracking-wider mb-2">Quick Reinforcer Presets</span>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => handleQuickAdd('Toy Bin', 'Attend to task for 5 minutes', 5)}
                className="w-full text-left text-2xs p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 rounded-md transition-colors flex items-center justify-between"
              >
                <span className="text-slate-700">🧸 Toy Bin (5 mins)</span>
                <span className="text-slate-400">5m Focus</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd('Sensory Swing', 'Complete current handwriting task', 10)}
                className="w-full text-left text-2xs p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 rounded-md transition-colors flex items-center justify-between"
              >
                <span className="text-slate-700">🛝 Sensory Swing (10 mins)</span>
                <span className="text-slate-400">Task Completion</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdd('iPad Free Time', 'Maintain quiet mouth for 10 minutes', 5)}
                className="w-full text-left text-2xs p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 rounded-md transition-colors flex items-center justify-between"
              >
                <span className="text-slate-700">📱 iPad App (5 mins)</span>
                <span className="text-slate-400">10m Calm</span>
              </button>
            </div>
          </div>
        </div>

        {/* Pending & Completed Lists */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Active Goals */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-sans font-medium text-slate-800 text-sm mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
              Active Goals Currently in Progress
            </h4>

            {pendingBreaks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                No active reward goals currently running. Configure one using the builder on the left to start tracking.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingBreaks.map((item) => (
                  <div key={item.id} className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-amber-500" />
                        <span className="font-sans font-semibold text-xs text-slate-800">
                          Working for: {item.workingFor}
                        </span>
                      </div>
                      <p className="font-sans text-2xs text-slate-600">
                        <strong>Goal Requirement:</strong> {item.condition}
                      </p>
                      <div className="flex items-center gap-2 text-3xs font-mono text-slate-400">
                        <span>Started at: {item.time}</span>
                        <span>•</span>
                        <span>Duration: {item.durationMinutes} mins</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => markCompleted(item.id)}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md shadow-xs flex items-center gap-1 text-2xs font-semibold px-2.5 transition-colors"
                        title="Mark goal met and break awarded"
                      >
                        <Check className="w-3.5 h-3.5" /> Met
                      </button>
                      <button
                        onClick={() => onDeleteBreak(item.id)}
                        className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-500 border border-slate-200 rounded-md transition-colors"
                        title="Cancel Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Break History Log */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-sans font-medium text-slate-800 text-sm mb-3 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-500" />
              Completed & Logged Break Cycles
            </h4>

            {completedBreaks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">
                No completed break sessions logged for today yet.
              </p>
            ) : (
              <div className="max-h-[220px] overflow-y-auto space-y-2">
                {completedBreaks.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5 font-sans font-medium text-slate-700">
                        <span>🎉 Jimmy earned <strong>{item.workingFor}</strong></span>
                        <span className="text-3xs text-gray-400 font-mono">({item.durationMinutes} mins)</span>
                      </div>
                      <p className="font-sans text-3xs text-slate-500 mt-0.5">
                        Met condition: "{item.condition}"
                      </p>
                      <div className="flex items-center gap-2 text-3xs font-mono text-gray-400 mt-1">
                        <span>Goal Set: {item.time}</span>
                        <span>•</span>
                        <span className="text-emerald-600 font-bold">Break Taken: {item.completedAt}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteBreak(item.id)}
                      className="p-1 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-md transition-all"
                      title="Delete log item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
