import { Student, BehaviorLog, GrowGlowDaily, BreakLog, TimerLog, TeacherSettings, EmailSimulation, ParentContactLog } from '../types';
import { initialStudents, initialBehaviorLogs, initialGrowGlowDaily, initialBreakLogs, initialTimerLogs, initialTeacherSettings } from '../seedData';

const KEYS = {
  STUDENTS: 'sp_students',
  BEHAVIOR_LOGS: 'sp_behavior_logs',
  GROW_GLOW: 'sp_grow_glow',
  BREAK_LOGS: 'sp_break_logs',
  TIMER_LOGS: 'sp_timer_logs',
  TEACHER_SETTINGS: 'sp_teacher_settings',
  EMAILS: 'sp_emails',
  PARENT_CONTACT_LOGS: 'sp_parent_contact_logs',
  THEME: 'sp_portal_theme'
};

export function loadAllData() {
  const students = localStorage.getItem(KEYS.STUDENTS);
  const behaviorLogs = localStorage.getItem(KEYS.BEHAVIOR_LOGS);
  const growGlow = localStorage.getItem(KEYS.GROW_GLOW);
  const breakLogs = localStorage.getItem(KEYS.BREAK_LOGS);
  const timerLogs = localStorage.getItem(KEYS.TIMER_LOGS);
  const settings = localStorage.getItem(KEYS.TEACHER_SETTINGS);
  const emails = localStorage.getItem(KEYS.EMAILS);
  const parentContactLogs = localStorage.getItem(KEYS.PARENT_CONTACT_LOGS);

  return {
    students: students ? JSON.parse(students) : initialStudents,
    behaviorLogs: behaviorLogs ? JSON.parse(behaviorLogs) : initialBehaviorLogs,
    growGlowDaily: growGlow ? JSON.parse(growGlow) : initialGrowGlowDaily,
    breakLogs: breakLogs ? JSON.parse(breakLogs) : initialBreakLogs,
    timerLogs: timerLogs ? JSON.parse(timerLogs) : initialTimerLogs,
    teacherSettings: settings ? JSON.parse(settings) : initialTeacherSettings,
    emails: emails ? JSON.parse(emails) : [] as EmailSimulation[],
    parentContactLogs: parentContactLogs ? JSON.parse(parentContactLogs) : [] as ParentContactLog[]
  };
}

export function saveStudents(data: Student[]) {
  localStorage.setItem(KEYS.STUDENTS, JSON.stringify(data));
}

export function saveBehaviorLogs(data: BehaviorLog[]) {
  localStorage.setItem(KEYS.BEHAVIOR_LOGS, JSON.stringify(data));
}

export function saveGrowGlowDaily(data: GrowGlowDaily[]) {
  localStorage.setItem(KEYS.GROW_GLOW, JSON.stringify(data));
}

export function saveBreakLogs(data: BreakLog[]) {
  localStorage.setItem(KEYS.BREAK_LOGS, JSON.stringify(data));
}

export function saveTimerLogs(data: TimerLog[]) {
  localStorage.setItem(KEYS.TIMER_LOGS, JSON.stringify(data));
}

export function saveTeacherSettings(data: TeacherSettings) {
  localStorage.setItem(KEYS.TEACHER_SETTINGS, JSON.stringify(data));
}

export function saveEmails(data: EmailSimulation[]) {
  localStorage.setItem(KEYS.EMAILS, JSON.stringify(data));
}

export function saveParentContactLogs(data: ParentContactLog[]) {
  localStorage.setItem(KEYS.PARENT_CONTACT_LOGS, JSON.stringify(data));
}

export function getPortalTheme(parentCode: string): string {
  const themes = localStorage.getItem(`${KEYS.THEME}_${parentCode}`);
  return themes || 'sky'; // sky is the default theme
}

export function savePortalTheme(parentCode: string, theme: string) {
  localStorage.setItem(`${KEYS.THEME}_${parentCode}`, theme);
}
