import React, { useState, useEffect, useRef } from 'react';
import { TimerLog, Student } from '../types';
import { Play, Pause, RotateCcw, Save, Trash2, Clock, Hourglass } from 'lucide-react';

interface TimerProps {
  student: Student;
  timerLogs: TimerLog[];
  onAddTimerLog: (category: 'behavior' | 'focus' | 'free_time' | 'break', durationSeconds: number, label: string) => void;
  onDeleteTimerLog: (logId: string) => void;
}

export default function BehaviorTimer({ student, timerLogs, onAddTimerLog, onDeleteTimerLog }: TimerProps) {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [category, setCategory] = useState<'behavior' | 'focus' | 'free_time' | 'break'>('focus');
  const [label, setLabel] = useState('');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Filter logs for this student
  const studentTimerLogs = timerLogs
    .filter((log) => log.studentId === student.id)
    .sort((a, b) => b.timestamp - a.timestamp);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSeconds(0);
  };

  const handleLogTimer = () => {
    if (seconds === 0) return;
    const finalLabel = label.trim() || getDefaultLabel();
    onAddTimerLog(category, seconds, finalLabel);
    resetTimer();
    setLabel('');
  };

  const getDefaultLabel = () => {
    switch (category) {
      case 'behavior':
        return 'Behavior observation tracking';
      case 'focus':
        return 'Task focus time interval';
      case 'free_time':
        return 'Unstructured free time length';
      case 'break':
        return 'Break period tracking';
    }
  };

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return [
      hrs > 0 ? String(hrs).padStart(2, '0') : null,
      String(mins).padStart(2, '0'),
      String(secs).padStart(2, '0')
    ]
      .filter(Boolean)
      .join(':');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Active Timer Box (Left 1/3) */}
        <div className="md:col-span-1 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col items-center justify-between min-h-[340px]">
          <div className="w-full text-center pb-3 border-b border-gray-100">
            <h4 className="font-sans font-medium text-slate-800 text-sm">Active Session Timer</h4>
            <span className="font-sans text-3xs text-gray-400">Track and log student intervals</span>
          </div>

          {/* Time Display */}
          <div className="my-6 text-center">
            <div className="font-mono text-4xl font-bold text-slate-800 tracking-wider font-semibold">
              {formatTime(seconds)}
            </div>
            <span className="text-2xs text-gray-400 block font-mono mt-1">HH:MM:SS</span>
          </div>

          {/* Category selection */}
          <div className="w-full space-y-2">
            <div>
              <label className="block text-3xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                Timer Category
              </label>
              <select
                className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white"
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
              >
                <option value="focus">🎯 Focus / Attend to Task</option>
                <option value="behavior">⚠️ Behavior Incident length</option>
                <option value="free_time">🎲 Unstructured Free Time</option>
                <option value="break">🧸 Earned Break Time</option>
              </select>
            </div>

            <div>
              <input
                type="text"
                className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                placeholder="Custom label / description..."
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="w-full flex gap-2 pt-4">
            <button
              onClick={toggleTimer}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg text-white shadow-xs flex items-center justify-center gap-1 transition-colors ${
                isActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-500 hover:bg-emerald-600'
              }`}
            >
              {isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isActive ? 'Pause' : 'Start'}
            </button>
            <button
              onClick={resetTimer}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-500 border border-slate-200 rounded-lg transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleLogTimer}
              disabled={seconds === 0}
              className="px-3 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Log completed time"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* History list (Right 2/3) */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col">
          <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-4">
            <div>
              <h4 className="font-sans font-medium text-slate-800 text-sm">Interval History Log</h4>
              <p className="font-sans text-3xs text-gray-400">Chronological history of recorded observation durations</p>
            </div>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>

          {studentTimerLogs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
              <Hourglass className="w-10 h-10 text-slate-300 mb-2 animate-bounce" />
              <p className="font-sans text-xs text-slate-400 italic">
                No timing sequences recorded for {student.name} today.
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px] pr-1">
              {studentTimerLogs.map((log) => {
                let badgeClass = 'bg-sky-50 text-sky-600';
                let icon = '🎯';
                if (log.category === 'behavior') {
                  badgeClass = 'bg-rose-50 text-rose-600';
                  icon = '⚠️';
                } else if (log.category === 'free_time') {
                  badgeClass = 'bg-purple-50 text-purple-600';
                  icon = '🎲';
                } else if (log.category === 'break') {
                  badgeClass = 'bg-amber-50 text-amber-600';
                  icon = '🧸';
                }

                return (
                  <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg font-mono font-bold ${badgeClass}`}>
                        {icon}
                      </div>
                      <div>
                        <div className="font-sans font-semibold text-slate-700">
                          {log.label}
                        </div>
                        <div className="flex items-center gap-2 text-3xs font-mono text-gray-400 mt-0.5">
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="capitalize font-medium text-slate-500">{log.category.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-800 bg-white border border-slate-100 px-2.5 py-1 rounded-md">
                        {formatTime(log.durationSeconds)}
                      </span>
                      <button
                        onClick={() => onDeleteTimerLog(log.id)}
                        className="p-1 text-slate-300 hover:text-rose-500 rounded-md transition-all"
                        title="Delete log item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
