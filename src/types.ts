export interface Student {
  id: string;
  name: string;
  parentCode: string;
  parentName: string;
  parentEmail: string;
  parentName2?: string;
  parentEmail2?: string;
  parentPhone2?: string;
  parentAddress2?: string;
  schedule: ScheduleItem[];
  goals: string[];
  accommodations: string[];
  triggers: string[];
  behaviorsOfConcern: string[];
  scoreRange: ScoreRangeConfig;
  userId?: string;
  parentPhone?: string;
  parentAddress?: string;
  birthday?: string;
  eligibilityCategories?: string[];
  profilePic?: string;
  isAbsent?: boolean;
  iepFile?: {
    name: string;
    size: number;
    uploadedAt: string;
    type?: string;
  };
  behaviorPlanFile?: {
    name: string;
    size: number;
    uploadedAt: string;
    type?: string;
  };
  isCoCaseload?: boolean;
  iepConferenceDueDate?: string; // YYYY-MM-DD
}

export interface ScheduleItem {
  id: string;
  time: string;
  activity: string;
}

export interface ScoreRangeConfig {
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
}

export interface ParentReply {
  id: string;
  author: string;
  text: string;
  timestamp: number;
}

export interface BehaviorLog {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  score: number;
  activity: string;
  setting: string;
  comment: string;
  triggers: string[];
  behaviorsOfConcern: string[];
  parentReplies: ParentReply[];
  timestamp: number;
  userId?: string;
}

export interface GrowGlowDaily {
  studentId: string;
  date: string; // YYYY-MM-DD
  grow: string;
  glow: string;
  finalized: boolean;
  finalizedAt?: string;
  userId?: string;
  parentSignature?: string;
  parentSignedAt?: string;
  parentSignature2?: string;
  parentSignedAt2?: string;
  teacherSignature?: string; // Drawn or automated teacher signature (Data URL or text)
  teacherSignedAt?: string; // Date & time timestamp
}

export interface BreakLog {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  workingFor: string;
  condition: string; // e.g. "Attend to task for 5 minutes"
  durationMinutes: number;
  status: 'pending' | 'completed';
  completedAt?: string; // HH:MM
  userId?: string;
}

export interface TimerLog {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  category: 'behavior' | 'focus' | 'free_time' | 'break';
  durationSeconds: number;
  timestamp: number;
  label?: string;
  userId?: string;
}

export interface CustomGraphSetting {
  id: string;
  name: string;
  type: 'bar' | 'line' | 'pie';
  metric: 'average_score' | 'trigger_count' | 'break_count' | 'behavior_of_concern_count';
}

export interface CoTeacherInfo {
  email: string;
  name?: string;
  addedAt: string;
}

export interface ParentPortalVisibility {
  scores: boolean;
  growGlow: boolean;
  supportPlan: boolean;
  progressTracks: boolean;
  pdfArchive: boolean;
}

export interface TeacherSettings {
  appUrl?: string;
  teacherName?: string;
  teacherEmail?: string;
  schoolName?: string;
  schoolPrimaryColor?: string;
  schoolSecondaryColor?: string;
  schoolAccentColor?: string;
  coTeachers?: CoTeacherInfo[];
  coTeachersEmails?: string[];
  enabledTabs: {
    timer: boolean;
    breaks: boolean;
    triggers: boolean;
    behaviorsOfConcern: boolean;
    accommodations: boolean;
  };
  enabledGraphs: {
    scoresOverTime: boolean;
    goalsTracking: boolean;
    settingsAnalysis: boolean;
    triggersAnalysis: boolean;
    behaviorsOfConcernAnalysis: boolean;
  };
  customGraphs: CustomGraphSetting[];
  parentPortalVisibility?: ParentPortalVisibility;
  teacherSignatureImage?: string; // Saved drawn signature data URL
  notificationsEnabled?: boolean; // Toggles system notifications on/off
}

export interface EmailSimulation {
  id: string;
  studentId: string;
  studentName: string;
  recipientEmail: string;
  recipientName: string;
  date: string;
  subject: string;
  body: string;
  timestamp: number;
  pdfContent: string; // Visual summary representation
}

export interface ChatMessage {
  id: string;
  sender: 'parent' | 'teacher' | 'co_teacher';
  senderName: string;
  recipientId: string; // For parent-teacher: studentId. For co-teacher: 'co_teachers_staff'
  text: string;
  timestamp: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  type: 'upload' | 'comment' | 'chat' | 'system';
  studentId?: string;
  studentName?: string;
}

export interface ParentContactLog {
  id: string;
  studentId: string;
  studentName: string;
  parentName: string; // The guardian contacted
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: 'phone' | 'meeting' | 'email' | 'other';
  notes: string;
  teacherName: string;
  timestamp: number;
  userId?: string;
}
