import React, { useState, useEffect } from 'react';
import { 
  Student, 
  BehaviorLog, 
  GrowGlowDaily, 
  BreakLog, 
  TimerLog, 
  TeacherSettings, 
  EmailSimulation,
  ParentReply,
  ChatMessage,
  AppNotification,
  ParentContactLog
} from './types';
import { 
  loadAllData, 
  saveStudents, 
  saveBehaviorLogs, 
  saveGrowGlowDaily, 
  saveBreakLogs, 
  saveTimerLogs, 
  saveTeacherSettings, 
  saveEmails,
  saveParentContactLogs
} from './utils/storage';
import { initialTeacherSettings, initialChatMessages } from './seedData';

// Firebase Imports
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { 
  saveStudentToDb, 
  deleteStudentFromDb,
  saveBehaviorLogToDb, 
  saveGrowGlowDailyToDb, 
  saveBreakLogToDb, 
  saveTimerLogToDb, 
  saveEmailToDb, 
  saveTeacherSettingsToDb, 
  findStudentByParentCode, 
  fetchStudentDataForParent,
  seedDefaultDataForNewUser,
  fetchStudentsFromDb,
  fetchBehaviorLogsFromDb,
  fetchGrowGlowDailyFromDb,
  fetchBreakLogsFromDb,
  fetchTimerLogsFromDb,
  fetchEmailsFromDb,
  getTeacherSettings,
  fetchSharedWorkspaces,
  fetchParentContactLogsFromDb,
  saveParentContactLogToDb,
  deleteParentContactLogFromDb
} from './utils/firebaseSync';

// Component imports
import AnalyticsCharts from './components/AnalyticsCharts';
import BreaksTracker from './components/BreaksTracker';
import BehaviorTimer from './components/BehaviorTimer';
import PrintReportBuilder from './components/PrintReportBuilder';
import StudentPDFArchive from './components/StudentPDFArchive';
import StudentProfileEditor from './components/StudentProfileEditor';
import ParentPortalView from './components/ParentPortalView';
import TeacherChatCenter from './components/TeacherChatCenter';
import ParentContactLogView from './components/ParentContactLogView';
import TracksIllustration from './components/TracksIllustration';
import SignatureCanvas from './components/SignatureCanvas';

// Icons
import { 
  Users, 
  FileText, 
  Clock, 
  Gift, 
  BarChart3, 
  Sliders, 
  Settings, 
  Mail, 
  UserSquare, 
  Lock, 
  Plus, 
  Calendar, 
  X, 
  Info, 
  Smile, 
  Heart, 
  CheckCircle, 
  Sparkles, 
  AlertCircle,
  Cloud,
  CloudOff,
  LogOut,
  RefreshCw,
  Trash2,
  MailWarning,
  Home,
  AlertTriangle,
  FileSpreadsheet,
  MessageSquare,
  Bell,
  BellOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- CORE SYSTEM STATE ---
  const [students, setStudents] = useState<Student[]>([]);
  const [behaviorLogs, setBehaviorLogs] = useState<BehaviorLog[]>([]);
  const [growGlowDaily, setGrowGlowDaily] = useState<GrowGlowDaily[]>([]);
  const [breakLogs, setBreakLogs] = useState<BreakLog[]>([]);
  const [timerLogs, setTimerLogs] = useState<TimerLog[]>([]);
  const [teacherSettings, setTeacherSettings] = useState<TeacherSettings | null>(null);
  const [parentTeacherSettings, setParentTeacherSettings] = useState<TeacherSettings | null>(null);
  const [emails, setEmails] = useState<EmailSimulation[]>([]);
  const [parentContactLogs, setParentContactLogs] = useState<ParentContactLog[]>([]);

  // --- CO-TEACHER STATE ---
  const [sharedWorkspaces, setSharedWorkspaces] = useState<{ userId: string; teacherName: string; teacherEmail: string }[]>([]);
  const [activeWorkspaceUserId, setActiveWorkspaceUserId] = useState<string | null>(null);
  const [coTeacherEmailInput, setCoTeacherEmailInput] = useState('');
  const [coTeacherNameInput, setCoTeacherNameInput] = useState('');

  // --- FIREBASE AUTHENTICATION STATE ---
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authIsSignUp, setAuthIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [bootTimeoutTriggered, setBootTimeoutTriggered] = useState(false);

  const currentWorkspaceId = activeWorkspaceUserId || (firebaseUser ? firebaseUser.uid : null);

  // --- ADD STUDENT PROFILE STATE ---
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentParentName, setNewStudentParentName] = useState('');
  const [newStudentParentEmail, setNewStudentParentEmail] = useState('');
  const [newStudentParentName2, setNewStudentParentName2] = useState('');
  const [newStudentParentEmail2, setNewStudentParentEmail2] = useState('');
  const [newStudentParentCode, setNewStudentParentCode] = useState('');
  const [newStudentIsCoCaseload, setNewStudentIsCoCaseload] = useState(false);

  // --- NAVIGATION STATE ---
  const [currentView, setCurrentView] = useState<'teacher' | 'parent_login' | 'parent_portal'>('teacher');
  const [currentStudentId, setCurrentStudentId] = useState<string>('student-1');
  const [activeTeacherTab, setActiveTeacherTab] = useState<'home' | 'tracker' | 'grow_glow' | 'timer' | 'breaks' | 'analytics' | 'reports' | 'profile' | 'settings' | 'emails' | 'pdf_archive' | 'chat' | 'contact_log'>('home');
  const [parentLoginCode, setParentLoginCode] = useState('');
  const [parentLoginError, setParentLoginError] = useState('');
  const [parentStudentId, setParentStudentId] = useState<string | null>(null);

  // --- ATTENDANCE STATE ---
  const [isAttendanceMode, setIsAttendanceMode] = useState(false);

  // --- HOME SCREEN QUICK GROW & GLOW EDIT STATES ---
  const [homeEditGgStudentId, setHomeEditGgStudentId] = useState<string | null>(null);
  const [homeGlowInput, setHomeGlowInput] = useState('');
  const [homeGrowInput, setHomeGrowInput] = useState('');

  // --- AUTOMATION TOAST STATE ---
  const [automationToast, setAutomationToast] = useState<{ show: boolean; msg: string; type: 'success' | 'info' }>({ show: false, msg: '', type: 'success' });
  const [saveSignatureToSettings, setSaveSignatureToSettings] = useState(true);

  // --- LOG POPUP FORM STATE ---
  const [showLogModal, setShowLogModal] = useState(false);
  const [logFormDate, setLogFormDate] = useState('');
  const [logFormTime, setLogFormTime] = useState('');
  const [logFormScore, setLogFormScore] = useState<number>(3);
  const [logFormActivity, setLogFormActivity] = useState('');
  const [logFormSetting, setLogFormSetting] = useState('Classroom');
  const [logFormComment, setLogFormComment] = useState('');
  const [logFormTriggers, setLogFormTriggers] = useState<string[]>([]);
  const [logFormConcerns, setLogFormConcerns] = useState<string[]>([]);

  // --- CLASS-WIDE SCORING SYSTEM STATE ---
  const [classMinScore, setClassMinScore] = useState<number>(1);
  const [classMaxScore, setClassMaxScore] = useState<number>(5);
  const [classMinLabel, setClassMinLabel] = useState<string>('Really Struggled');
  const [classMaxLabel, setClassMaxLabel] = useState<string>('Fantastic');

  // --- CHAT SYSTEM STATE ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('sp_chat_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialChatMessages;
      }
    }
    return initialChatMessages;
  });

  useEffect(() => {
    localStorage.setItem('sp_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const handleSendChatMessage = (sender: 'parent' | 'teacher' | 'co_teacher', senderName: string, recipientId: string, text: string) => {
    if (!text.trim()) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender,
      senderName,
      recipientId,
      text: text.trim(),
      timestamp: Date.now()
    };
    setChatMessages(prev => [...prev, newMsg]);

    // Track as chat notification
    const studentName = students.find(s => s.id === recipientId)?.name || '';
    addAppNotification(
      `New Message from ${senderName}`,
      `"${text.trim().substring(0, 40)}${text.trim().length > 40 ? '...' : ''}"`,
      'chat',
      recipientId,
      studentName
    );
  };

  // --- NOTIFICATION ENGINE ---
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('sp_notifications_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('sp_notifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  useEffect(() => {
    localStorage.setItem('sp_notifications_enabled', String(notificationsEnabled));
  }, [notificationsEnabled]);

  useEffect(() => {
    localStorage.setItem('sp_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const playNotificationSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = audioCtx.currentTime;
      
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(1046.50, now + 0.15); // C6
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(659.25, now); // E5
      osc2.frequency.exponentialRampToValueAtTime(1318.51, now + 0.15); // E6
      
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      
      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.4);
      osc2.stop(now + 0.4);
    } catch (err) {
      console.warn('Web Audio playback blocked or not supported:', err);
    }
  };

  const addAppNotification = (
    title: string,
    body: string,
    type: 'upload' | 'comment' | 'chat' | 'system',
    studentId?: string,
    studentName?: string
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title,
      body,
      timestamp: Date.now(),
      read: false,
      type,
      studentId,
      studentName
    };

    setNotifications((prev) => [newNotif, ...prev].slice(0, 50));

    if (notificationsEnabled) {
      playNotificationSound();

      // Trigger HTML5 Desktop Notification
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(title, { body });
        } catch (err) {
          console.warn('HTML5 Notification failed:', err);
        }
      }

      // Display in-app alert toast
      triggerToast(`🔔 ${title}: ${body}`, 'success');
    }
  };

  const toggleNotifications = () => {
    const nextVal = !notificationsEnabled;
    setNotificationsEnabled(nextVal);
    
    if (nextVal) {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          Notification.requestPermission();
        }
      }
      triggerToast("System and Browser Notifications Enabled!", "success");
    } else {
      triggerToast("Notifications Muted.", "info");
    }

    if (teacherSettings) {
      updateTeacherSettings({
        ...teacherSettings,
        notificationsEnabled: nextVal
      });
    }
  };

  // Listen to Auth changes & sync with cloud or local storage fallback
  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      // Fall back to LocalStorage
      const data = loadAllData();
      setStudents(data.students);
      setBehaviorLogs(data.behaviorLogs);
      setGrowGlowDaily(data.growGlowDaily);
      setBreakLogs(data.breakLogs);
      setTimerLogs(data.timerLogs);
      setTeacherSettings(data.teacherSettings);
      setEmails(data.emails);
      setParentContactLogs(data.parentContactLogs || []);
      
      if (data.students && data.students.length > 0) {
        setCurrentStudentId(data.students[0].id);
        setClassMinScore(data.students[0].scoreRange.min);
        setClassMaxScore(data.students[0].scoreRange.max);
        setClassMinLabel(data.students[0].scoreRange.minLabel || 'Really Struggled');
        setClassMaxLabel(data.students[0].scoreRange.maxLabel || 'Fantastic');
      }
      return () => {};
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthLoading(true);
      if (user) {
        setFirebaseUser(user);
        // Discover shared workspaces
        try {
          const shared = await fetchSharedWorkspaces(user.email || '');
          setSharedWorkspaces(shared);
        } catch (err) {
          console.error('Error fetching shared workspaces on login:', err);
        }
        // This will trigger the sync data useEffect
        setActiveWorkspaceUserId(user.uid);
      } else {
        setFirebaseUser(null);
        setActiveWorkspaceUserId(null);
        setSharedWorkspaces([]);
        
        // Fall back to LocalStorage
        const data = loadAllData();
        setStudents(data.students);
        setBehaviorLogs(data.behaviorLogs);
        setGrowGlowDaily(data.growGlowDaily);
        setBreakLogs(data.breakLogs);
        setTimerLogs(data.timerLogs);
        setTeacherSettings(data.teacherSettings);
        setEmails(data.emails);
        setParentContactLogs(data.parentContactLogs || []);
        
        if (data.students && data.students.length > 0) {
          setCurrentStudentId(data.students[0].id);
          setClassMinScore(data.students[0].scoreRange.min);
          setClassMaxScore(data.students[0].scoreRange.max);
          setClassMinLabel(data.students[0].scoreRange.minLabel || 'Really Struggled');
          setClassMaxLabel(data.students[0].scoreRange.maxLabel || 'Fantastic');
        }
        setAuthLoading(false);
      }
    });
    
    return () => unsubscribe();
  }, []);

  // Sync workspace data whenever active workspace changes
  useEffect(() => {
    if (!firebaseUser || !activeWorkspaceUserId) return;

    const syncData = async () => {
      setAuthLoading(true);
      try {
        const cloudStudents = await fetchStudentsFromDb(activeWorkspaceUserId);
        
        if (cloudStudents.length > 0) {
          // Already initialized on Cloud! Retrieve everything
          const cloudLogs = await fetchBehaviorLogsFromDb(activeWorkspaceUserId);
          const cloudGG = await fetchGrowGlowDailyFromDb(activeWorkspaceUserId);
          const cloudBreaks = await fetchBreakLogsFromDb(activeWorkspaceUserId);
          const cloudTimers = await fetchTimerLogsFromDb(activeWorkspaceUserId);
          const cloudEmails = await fetchEmailsFromDb(activeWorkspaceUserId);
          const cloudSettings = await getTeacherSettings(activeWorkspaceUserId);
          let cloudContactLogs: ParentContactLog[] = [];
          try {
            cloudContactLogs = await fetchParentContactLogsFromDb(activeWorkspaceUserId);
          } catch (e) {
            console.error('Error fetching contact logs from DB:', e);
          }

          setStudents(cloudStudents);
          setBehaviorLogs(cloudLogs);
          setGrowGlowDaily(cloudGG);
          setBreakLogs(cloudBreaks);
          setTimerLogs(cloudTimers);
          setEmails(cloudEmails);
          setParentContactLogs(cloudContactLogs);
          
          if (cloudSettings) {
            setTeacherSettings(cloudSettings);
            if (cloudSettings.notificationsEnabled !== undefined) {
              setNotificationsEnabled(cloudSettings.notificationsEnabled);
            }
          } else {
            // Ensure settings exists
            const defaultSettings = {
              ...initialTeacherSettings,
              teacherEmail: activeWorkspaceUserId === firebaseUser.uid ? (firebaseUser.email || '') : '',
              teacherName: activeWorkspaceUserId === firebaseUser.uid ? (firebaseUser.displayName || 'Lead Teacher') : 'Lead Teacher'
            };
            setTeacherSettings(defaultSettings);
            await saveTeacherSettingsToDb(activeWorkspaceUserId, defaultSettings);
          }
          
          // Set current student to first student from cloud
          setCurrentStudentId(cloudStudents[0].id);
          setClassMinScore(cloudStudents[0].scoreRange.min);
          setClassMaxScore(cloudStudents[0].scoreRange.max);
          setClassMinLabel(cloudStudents[0].scoreRange.minLabel || 'Really Struggled');
          setClassMaxLabel(cloudStudents[0].scoreRange.maxLabel || 'Fantastic');
        } else {
          // New user without cloud records. Automatically seed workspace to Firestore
          // (Only seed if it's the user's OWN workspace!)
          if (activeWorkspaceUserId === firebaseUser.uid) {
            const defaultSettings = {
              ...initialTeacherSettings,
              teacherEmail: firebaseUser.email || '',
              teacherName: firebaseUser.displayName || 'Lead Teacher'
            };
            await saveTeacherSettingsToDb(firebaseUser.uid, defaultSettings);
            await seedDefaultDataForNewUser(firebaseUser.uid);
            
            const cloudStudents = await fetchStudentsFromDb(firebaseUser.uid);
            const cloudLogs = await fetchBehaviorLogsFromDb(firebaseUser.uid);
            const cloudGG = await fetchGrowGlowDailyFromDb(firebaseUser.uid);
            const cloudBreaks = await fetchBreakLogsFromDb(firebaseUser.uid);
            const cloudTimers = await fetchTimerLogsFromDb(firebaseUser.uid);
            const cloudEmails = await fetchEmailsFromDb(firebaseUser.uid);
            const cloudSettings = await getTeacherSettings(firebaseUser.uid);
            let cloudContactLogs: ParentContactLog[] = [];
            try {
              cloudContactLogs = await fetchParentContactLogsFromDb(firebaseUser.uid);
            } catch (e) {
              console.error('Error fetching contact logs from DB on seed:', e);
            }

            setStudents(cloudStudents);
            setBehaviorLogs(cloudLogs);
            setGrowGlowDaily(cloudGG);
            setBreakLogs(cloudBreaks);
            setTimerLogs(cloudTimers);
            setEmails(cloudEmails);
            setParentContactLogs(cloudContactLogs);
            if (cloudSettings) {
              setTeacherSettings(cloudSettings);
              if (cloudSettings.notificationsEnabled !== undefined) {
                setNotificationsEnabled(cloudSettings.notificationsEnabled);
              }
            }
            
            if (cloudStudents.length > 0) {
              setCurrentStudentId(cloudStudents[0].id);
              setClassMinScore(cloudStudents[0].scoreRange.min);
              setClassMaxScore(cloudStudents[0].scoreRange.max);
              setClassMinLabel(cloudStudents[0].scoreRange.minLabel || 'Really Struggled');
              setClassMaxLabel(cloudStudents[0].scoreRange.maxLabel || 'Fantastic');
            }
          } else {
            // Shared workspace has no students yet
            setStudents([]);
            setBehaviorLogs([]);
            setGrowGlowDaily([]);
            setBreakLogs([]);
            setTimerLogs([]);
            setEmails([]);
            setParentContactLogs([]);
          }
        }
        triggerToast(`Switched active workspace successfully!`, 'success');
      } catch (err) {
        console.error('Error loading Firestore data:', err);
        triggerToast(`Cloud quota/access issues detected. Falling back to offline local storage!`, 'info');
        
        // Fall back to LocalStorage
        const data = loadAllData();
        setStudents(data.students);
        setBehaviorLogs(data.behaviorLogs);
        setGrowGlowDaily(data.growGlowDaily);
        setBreakLogs(data.breakLogs);
        setTimerLogs(data.timerLogs);
        setTeacherSettings(data.teacherSettings);
        setEmails(data.emails);
        setParentContactLogs(data.parentContactLogs || []);
        
        if (data.students && data.students.length > 0) {
          setCurrentStudentId(data.students[0].id);
          setClassMinScore(data.students[0].scoreRange.min);
          setClassMaxScore(data.students[0].scoreRange.max);
          setClassMinLabel(data.students[0].scoreRange.minLabel || 'Really Struggled');
          setClassMaxLabel(data.students[0].scoreRange.maxLabel || 'Fantastic');
        }
      } finally {
        setAuthLoading(false);
      }
    };

    syncData();
  }, [activeWorkspaceUserId, firebaseUser]);

  // Safety timeout to prevent getting stuck on booting screen (e.g. in native APK webviews or offline/slow connections)
  useEffect(() => {
    const timer = setTimeout(() => {
      setBootTimeoutTriggered(true);
      setTeacherSettings((currSettings) => {
        if (!currSettings) {
          console.warn('Boot timeout reached. Performing offline state initialization...');
          const data = loadAllData();
          setStudents((currStudents) => {
            if (currStudents.length === 0) {
              if (data.students && data.students.length > 0) {
                setCurrentStudentId(data.students[0].id);
                setClassMinScore(data.students[0].scoreRange.min);
                setClassMaxScore(data.students[0].scoreRange.max);
                setClassMinLabel(data.students[0].scoreRange.minLabel || 'Really Struggled');
                setClassMaxLabel(data.students[0].scoreRange.maxLabel || 'Fantastic');
              }
              return data.students;
            }
            return currStudents;
          });
          setBehaviorLogs((currLogs) => currLogs.length === 0 ? data.behaviorLogs : currLogs);
          setGrowGlowDaily((currGG) => currGG.length === 0 ? data.growGlowDaily : currGG);
          setBreakLogs((currBreaks) => currBreaks.length === 0 ? data.breakLogs : currBreaks);
          setTimerLogs((currTimers) => currTimers.length === 0 ? data.timerLogs : currTimers);
          setEmails((currEmails) => currEmails.length === 0 ? data.emails : currEmails);
          setParentContactLogs((currLogs) => currLogs.length === 0 ? (data.parentContactLogs || []) : currLogs);
          return data.teacherSettings;
        }
        return currSettings;
      });
      setAuthLoading(false);
    }, 2500); // 2.5 seconds max load time

    return () => clearTimeout(timer);
  }, []);

  const activeStudent = students.find((s) => s.id === currentStudentId) || students[0];

  const [dismissedIepAlerts, setDismissedIepAlerts] = useState<Record<string, boolean>>({});

  const getDaysUntilIep = (dueDateStr?: string) => {
    if (!dueDateStr) return null;
    const due = new Date(dueDateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0,0,0,0);
    due.setHours(0,0,0,0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Auto-set the rating activity to the closest current scheduled activity on selecting a student
  useEffect(() => {
    if (activeStudent && activeStudent.schedule && activeStudent.schedule.length > 0) {
      setLogFormActivity(activeStudent.schedule[0].activity);
    }
  }, [currentStudentId, students]);

  if ((!teacherSettings || students.length === 0) && !bootTimeoutTriggered) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 font-sans">
        <div className="text-center space-y-2">
          <Clock className="w-8 h-8 text-sky-500 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600">Booting Behavior Tracker System...</p>
        </div>
      </div>
    );
  }

  // --- LOCALSTORAGE SAVE PROXIES ---
  const updateStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
    saveStudents(newStudents);
  };

  const updateBehaviorLogs = (newLogs: BehaviorLog[]) => {
    setBehaviorLogs(newLogs);
    saveBehaviorLogs(newLogs);
  };

  const updateGrowGlowDaily = (newGG: GrowGlowDaily[]) => {
    setGrowGlowDaily(newGG);
    saveGrowGlowDaily(newGG);
  };

  const updateBreakLogs = (newBreaks: BreakLog[]) => {
    setBreakLogs(newBreaks);
    saveBreakLogs(newBreaks);
  };

  const updateTimerLogs = (newTimers: TimerLog[]) => {
    setTimerLogs(newTimers);
    saveTimerLogs(newTimers);
  };

  const updateTeacherSettings = (newSettings: TeacherSettings) => {
    setTeacherSettings(newSettings);
    saveTeacherSettings(newSettings);
    if (firebaseUser && currentWorkspaceId) {
      saveTeacherSettingsToDb(currentWorkspaceId, newSettings).catch(console.error);
    }
  };

  const updateEmails = (newEmails: EmailSimulation[]) => {
    setEmails(newEmails);
    saveEmails(newEmails);
  };

  const updateParentContactLogs = (newContactLogs: ParentContactLog[]) => {
    setParentContactLogs(newContactLogs);
    saveParentContactLogs(newContactLogs);
  };

  // --- RATING FORM POPUP TRIGGERS ---
  const triggerLogFormPopup = (studentId: string) => {
    // Prefill date & time according to local time
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);

    const targetStudent = students.find((s) => s.id === studentId) || activeStudent;
    
    setLogFormDate(dateStr);
    setLogFormTime(timeStr);
    setLogFormScore(Math.round((targetStudent.scoreRange.max + targetStudent.scoreRange.min) / 2));
    
    if (targetStudent.schedule.length > 0) {
      setLogFormActivity(targetStudent.schedule[0].activity);
    } else {
      setLogFormActivity('General Work');
    }
    
    setLogFormSetting('Classroom');
    setLogFormComment('');
    setLogFormTriggers([]);
    setLogFormConcerns([]);
    
    // Select student in sidebar
    setCurrentStudentId(studentId);
    setShowLogModal(true);
  };

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newLog: BehaviorLog = {
      id: `log-${Date.now()}`,
      studentId: currentStudentId,
      date: logFormDate,
      time: logFormTime,
      score: logFormScore,
      activity: logFormActivity,
      setting: logFormSetting,
      comment: logFormComment,
      triggers: logFormTriggers,
      behaviorsOfConcern: logFormConcerns,
      parentReplies: [],
      timestamp: new Date(`${logFormDate}T${logFormTime}`).getTime() || Date.now()
    };

    const updatedLogs = [...behaviorLogs, newLog];
    updateBehaviorLogs(updatedLogs);
    setShowLogModal(false);

    if (firebaseUser && currentWorkspaceId) {
      saveBehaviorLogToDb(currentWorkspaceId, newLog).catch(console.error);
    }

    // Notify user of updated log
    addAppNotification(
      'New Behavior Entry Added',
      `Rating ${logFormScore}/${activeStudent.scoreRange.max} uploaded for ${activeStudent.name} during ${logFormActivity}.`,
      'upload',
      currentStudentId,
      activeStudent.name
    );
  };

  const handleQuickEmojiInsert = (emoji: string) => {
    setLogFormComment((prev) => prev + emoji);
  };

  // --- AUTOMATION TRACER: DAILY FINALIZATION & MOCK EMAIL DISPATCH ---
  function triggerToast(msg: string, type: 'success' | 'info' = 'success') {
    setAutomationToast({ show: true, msg, type });
    setTimeout(() => {
      setAutomationToast({ show: false, msg: '', type: 'success' });
    }, 5000);
  }

  const handleFinalizeAndEmail = (studentId: string, dateStr: string, customizedSectionsOrSigUrl?: string[] | string) => {
    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    const teacherSigUrl = typeof customizedSectionsOrSigUrl === 'string' ? customizedSectionsOrSigUrl : undefined;

    // 1. Mark the date as finalized in growGlowDaily
    let dayGG = growGlowDaily.find(g => g.studentId === studentId && g.date === dateStr);
    const updatedGG = [...growGlowDaily];
    
    if (dayGG) {
      dayGG.finalized = true;
      dayGG.finalizedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (teacherSigUrl) {
        dayGG.teacherSignature = teacherSigUrl;
        dayGG.teacherSignedAt = new Date().toLocaleString();
      }
    } else {
      dayGG = {
        studentId,
        date: dateStr,
        grow: 'Continuing to build focus thresholds',
        glow: 'Jimmy worked incredibly hard today! 👍',
        finalized: true,
        finalizedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ...(teacherSigUrl ? {
          teacherSignature: teacherSigUrl,
          teacherSignedAt: new Date().toLocaleString()
        } : {})
      };
      updatedGG.push(dayGG);
    }
    updateGrowGlowDaily(updatedGG);
    if (firebaseUser && currentWorkspaceId) {
      saveGrowGlowDailyToDb(currentWorkspaceId, dayGG).catch(console.error);
    }

    // 2. Compile customized PDF report details for the mock email body
    const filteredLogs = behaviorLogs.filter(l => l.studentId === studentId && l.date === dateStr);
    const avgScore = filteredLogs.length > 0
      ? (filteredLogs.reduce((sum, l) => sum + l.score, 0) / filteredLogs.length).toFixed(1)
      : 'N/A';

    const basePortalUrl = (teacherSettings && teacherSettings.appUrl) || window.location.origin;
    const newEmails: EmailSimulation[] = [];

    // Email to Parent 1
    newEmails.push({
      id: `email-p1-${Date.now()}`,
      studentId,
      studentName: targetStudent.name,
      recipientName: targetStudent.parentName,
      recipientEmail: targetStudent.parentEmail,
      date: dateStr,
      subject: `Daily Progress Summary Report: ${targetStudent.name} (${dateStr})`,
      body: `Dear ${targetStudent.parentName},

We have finalized today's daily log and compiled the official progress report card for ${targetStudent.name}. Below is a high-level summary of today's academic performance and support indicators.

--- DAILY PROGRESS RECAP ---
Date: ${dateStr}
Average Behavior Rating: ${avgScore} / ${targetStudent.scoreRange.max}

🌟 DAILY GLOW (What went well):
"${dayGG.glow}"

🌱 DAILY GROW (Area of continuous support):
"${dayGG.grow}"

⚡ ANTECEDENT TRIGGERS LOGGED:
${filteredLogs.flatMap(l => l.triggers).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.triggers))).map(t => `- ${t}`).join('\n')
  : '- None recorded today'}

⚠️ RECORDED BEHAVIORS OF CONCERN:
${filteredLogs.flatMap(l => l.behaviorsOfConcern).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.behaviorsOfConcern))).map(c => `- ${c}`).join('\n')
  : '- None recorded today'}

Your secure digital parent portal is updated in real time. Please visit ${basePortalUrl} and enter your personal portal code "${targetStudent.parentCode}" to leave replies, view lesson timetables, or personalize your portal theme.

Warm regards,
Special Education Classroom Team`,
      timestamp: Date.now(),
      pdfContent: `Compiled Daily Log PDF (${filteredLogs.length} activity ratings, average rating: ${avgScore})`
    });

    // Email to Parent 2 (if registered)
    if (targetStudent.parentEmail2 && targetStudent.parentName2) {
      newEmails.push({
        id: `email-p2-${Date.now()}`,
        studentId,
        studentName: targetStudent.name,
        recipientName: targetStudent.parentName2,
        recipientEmail: targetStudent.parentEmail2,
        date: dateStr,
        subject: `Daily Progress Summary Report: ${targetStudent.name} (${dateStr})`,
        body: `Dear ${targetStudent.parentName2},

We have finalized today's daily log and compiled the official progress report card for ${targetStudent.name}. Below is a high-level summary of today's academic performance and support indicators.

--- DAILY PROGRESS RECAP ---
Date: ${dateStr}
Average Behavior Rating: ${avgScore} / ${targetStudent.scoreRange.max}

🌟 DAILY GLOW (What went well):
"${dayGG.glow}"

🌱 DAILY GROW (Area of continuous support):
"${dayGG.grow}"

⚡ ANTECEDENT TRIGGERS LOGGED:
${filteredLogs.flatMap(l => l.triggers).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.triggers))).map(t => `- ${t}`).join('\n')
  : '- None recorded today'}

⚠️ RECORDED BEHAVIORS OF CONCERN:
${filteredLogs.flatMap(l => l.behaviorsOfConcern).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.behaviorsOfConcern))).map(c => `- ${c}`).join('\n')
  : '- None recorded today'}

Your secure digital parent portal is updated in real time. Please visit ${basePortalUrl} and enter your personal portal code "${targetStudent.parentCode}" to leave replies, view lesson timetables, or personalize your portal theme.

Warm regards,
Special Education Classroom Team`,
        timestamp: Date.now() + 1,
        pdfContent: `Compiled Daily Log PDF (${filteredLogs.length} activity ratings, average rating: ${avgScore})`
      });
    }

    // Email to Main Teacher
    const mainTeacherName = teacherSettings?.teacherName || 'Lead Teacher';
    const mainTeacherEmail = teacherSettings?.teacherEmail || 'teacher@school.edu';
    newEmails.push({
      id: `email-main-${Date.now()}`,
      studentId,
      studentName: targetStudent.name,
      recipientName: mainTeacherName,
      recipientEmail: mainTeacherEmail,
      date: dateStr,
      subject: `[Copy] Daily Progress Summary Report: ${targetStudent.name} (${dateStr})`,
      body: `Dear ${mainTeacherName} (Lead Teacher),

This is your copy of today's finalized Daily Progress Summary Report for your student, ${targetStudent.name}.

--- DAILY PROGRESS RECAP ---
Date: ${dateStr}
Average Behavior Rating: ${avgScore} / ${targetStudent.scoreRange.max}

🌟 DAILY GLOW (What went well):
"${dayGG.glow}"

🌱 DAILY GROW (Area of continuous support):
"${dayGG.grow}"

⚡ ANTECEDENT TRIGGERS LOGGED:
${filteredLogs.flatMap(l => l.triggers).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.triggers))).map(t => `- ${t}`).join('\n')
  : '- None recorded today'}

⚠️ RECORDED BEHAVIORS OF CONCERN:
${filteredLogs.flatMap(l => l.behaviorsOfConcern).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.behaviorsOfConcern))).map(c => `- ${c}`).join('\n')
  : '- None recorded today'}

Best,
Special Education Portal Automation`,
      timestamp: Date.now() + 2,
      pdfContent: `Compiled Daily Log PDF (${filteredLogs.length} activity ratings, average rating: ${avgScore})`
    });

    // Email to Co-Teachers
    const coTeachersList = teacherSettings?.coTeachers || [];
    coTeachersList.forEach((co, idx) => {
      newEmails.push({
        id: `email-co-${idx}-${Date.now()}`,
        studentId,
        studentName: targetStudent.name,
        recipientName: co.name || 'Co-Teacher',
        recipientEmail: co.email,
        date: dateStr,
        subject: `[Copy] Daily Progress Summary Report: ${targetStudent.name} (${dateStr})`,
        body: `Dear ${co.name || 'Co-Teacher'} (Co-Teacher),

This is your copy of today's finalized Daily Progress Summary Report for your student, ${targetStudent.name}.

--- DAILY PROGRESS RECAP ---
Date: ${dateStr}
Average Behavior Rating: ${avgScore} / ${targetStudent.scoreRange.max}

🌟 DAILY GLOW (What went well):
"${dayGG.glow}"

🌱 DAILY GROW (Area of continuous support):
"${dayGG.grow}"

⚡ ANTECEDENT TRIGGERS LOGGED:
${filteredLogs.flatMap(l => l.triggers).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.triggers))).map(t => `- ${t}`).join('\n')
  : '- None recorded today'}

⚠️ RECORDED BEHAVIORS OF CONCERN:
${filteredLogs.flatMap(l => l.behaviorsOfConcern).length > 0 
  ? Array.from(new Set(filteredLogs.flatMap(l => l.behaviorsOfConcern))).map(c => `- ${c}`).join('\n')
  : '- None recorded today'}

Best,
Special Education Portal Automation`,
        timestamp: Date.now() + 3 + idx,
        pdfContent: `Compiled Daily Log PDF (${filteredLogs.length} activity ratings, average rating: ${avgScore})`
      });
    });

    updateEmails([...newEmails, ...emails]);
    if (firebaseUser && currentWorkspaceId) {
      newEmails.forEach(email => {
        saveEmailToDb(currentWorkspaceId, email).catch(console.error);
      });
    }

    // 4. Trigger UI Celebration and Toast
    let toastMsg = `✨ Automation: Daily PDF report compiled and emailed to ${targetStudent.parentName} (${targetStudent.parentEmail})`;
    if (targetStudent.parentEmail2) {
      toastMsg += ` and ${targetStudent.parentName2} (${targetStudent.parentEmail2})`;
    }
    toastMsg += `, Lead Teacher, and co-teachers automatically!`;
    triggerToast(toastMsg, 'success');

    addAppNotification(
      'Daily Summary Report Finalized',
      `Daily PDF report for ${targetStudent.name} was compiled & emailed successfully.`,
      'system',
      studentId,
      targetStudent.name
    );
  };

  // --- PARENT PORTAL LOGIN PROCESS ---
  const handleParentLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = parentLoginCode.trim().toUpperCase();
    if (!code) return;

    setParentLoginError('');
    
    // 1. Try fetching student dynamically from global Cloud database!
    try {
      const dbStudent = await findStudentByParentCode(code);
      if (dbStudent) {
        // Fetch all student metrics from Firestore securely (unrestricted by teacher UID since it queries studentId)
        const parentData = await fetchStudentDataForParent(dbStudent.id);
        
        // Merge student profile into current local roster so UI selects and displays it cleanly
        setStudents((prev) => {
          const filtered = prev.filter((s) => s.id !== dbStudent.id);
          return [dbStudent, ...filtered];
        });
        
        setBehaviorLogs(parentData.behaviorLogs);
        setGrowGlowDaily(parentData.growGlowDaily);
        setBreakLogs(parentData.breakLogs);
        setTimerLogs(parentData.timerLogs);
        
        // Load the teacher settings for this school profile
        if (dbStudent.userId) {
          const tSettings = await getTeacherSettings(dbStudent.userId);
          if (tSettings) {
            setParentTeacherSettings(tSettings);
          }
        }
        
        setParentStudentId(dbStudent.id);
        setCurrentStudentId(dbStudent.id);
        setCurrentView('parent_portal');
        triggerToast(`Verified Parent Access Code. Live Portal loaded for ${dbStudent.name}!`, 'success');
        return;
      }
    } catch (err) {
      console.error('Firestore parent fetch error, resorting to offline cache:', err);
    }

    // 2. Fall back to local list if offline
    const matchedStudent = students.find((s) => s.parentCode === code);
    if (matchedStudent) {
      setParentTeacherSettings(teacherSettings);
      setParentStudentId(matchedStudent.id);
      setCurrentStudentId(matchedStudent.id);
      setCurrentView('parent_portal');
      triggerToast(`Loaded offline parent portal for ${matchedStudent.name}.`, 'info');
    } else {
      setParentLoginError('Invalid verification code. Please check your spelling or contact the classroom teacher.');
    }
  };

  // --- TAB ACTION HANDLERS ---
  const handleAddParentReply = (logId: string, replyText: string) => {
    const currentParentStudent = students.find(s => s.id === parentStudentId);
    const parentCodeMatched = currentParentStudent?.parentCode || 'parent';
    const parentNameStr = currentParentStudent?.parentName || 'Parent';

    // Find teacher UID from student doc or current logged-in user
    const teacherUid = currentParentStudent?.userId || firebaseUser?.uid;

    const updatedLogs = behaviorLogs.map((log) => {
      if (log.id === logId) {
        const newReply: ParentReply = {
          id: `rep-${Date.now()}`,
          author: parentNameStr,
          text: replyText,
          timestamp: Date.now()
        };
        const updatedLog = {
          ...log,
          parentReplies: [...log.parentReplies, newReply]
        };

        // Save to Firestore dynamically (unrestricted write since security rules allow)
        if (teacherUid) {
          saveBehaviorLogToDb(teacherUid, updatedLog).catch(console.error);
        }

        // Trigger notification
        addAppNotification(
          'New Comment Posted',
          `Guardian ${parentNameStr} commented: "${replyText.substring(0, 40)}${replyText.length > 40 ? '...' : ''}"`,
          'comment',
          currentParentStudent?.id,
          currentParentStudent?.name
        );

        return updatedLog;
      }
      return log;
    });

    updateBehaviorLogs(updatedLogs);
    triggerToast("Reply posted! Teacher notified.", "success");
  };

  const handleSignGrowGlow = (studentId: string, dateStr: string, signatureText: string, isSecondParent?: boolean) => {
    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    const teacherUid = targetStudent.userId || firebaseUser?.uid;
    const dateFormatted = new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    });

    const existingIdx = growGlowDaily.findIndex((g) => g.studentId === studentId && g.date === dateStr);
    const updated = [...growGlowDaily];
    let record: GrowGlowDaily;

    if (existingIdx >= 0) {
      record = {
        ...updated[existingIdx],
        ...(isSecondParent ? {
          parentSignature2: signatureText,
          parentSignedAt2: new Date().toISOString()
        } : {
          parentSignature: signatureText,
          parentSignedAt: new Date().toISOString()
        })
      };
      updated[existingIdx] = record;
    } else {
      record = {
        studentId,
        date: dateStr,
        grow: 'Continuing to build focus thresholds',
        glow: 'Jimmy worked hard today! 👍',
        finalized: true,
        ...(isSecondParent ? {
          parentSignature2: signatureText,
          parentSignedAt2: new Date().toISOString()
        } : {
          parentSignature: signatureText,
          parentSignedAt: new Date().toISOString()
        })
      };
      updated.push(record);
    }
    updateGrowGlowDaily(updated);
    if (teacherUid) {
      saveGrowGlowDailyToDb(teacherUid, record).catch(console.error);
    }

    // 1. Trigger live Toast notification for teacher / classroom dashboard
    triggerToast(`🔔 E-Sign Alert: ${targetStudent.parentName} digitally signed the progress summary report card for ${targetStudent.name} (${dateStr})!`, 'success');

    // 2. Dispatch simulated email alerts to the Lead Teacher and Co-Teachers
    const activeSettingsObj = parentTeacherSettings || teacherSettings;
    const leadEmail = activeSettingsObj?.teacherEmail || 'teacher@school.edu';
    const leadName = activeSettingsObj?.teacherName || 'Lead Teacher';
    const coTeachersList = activeSettingsObj?.coTeachers || [];

    const newEmails: EmailSimulation[] = [];

    // Email to Lead Teacher
    newEmails.push({
      id: `esign-alert-lead-${Date.now()}`,
      studentId,
      studentName: targetStudent.name,
      recipientName: leadName,
      recipientEmail: leadEmail,
      date: dateStr,
      subject: `[E-Signed Alert] ${targetStudent.name} Progress Summary (${dateStr})`,
      body: `Dear ${leadName},

This is an automated system notification.

Guardian ${targetStudent.parentName} has digitally e-signed the finalized Daily Progress Summary Report for ${targetStudent.name} on ${dateStr}.

--- SIGNATURE DETAILS ---
Date: ${dateFormatted}
Guardian E-Signature: "${signatureText}"
Verification Stamp: SECURE_ESIGN_${Date.now()}_SPED

You can view the signed document and audit history in your Teacher Dashboard under the "PDF Archive" tab.

Best regards,
Special Education Portal Automation`,
      pdfContent: `E-Sign Verified: Digital Daily Summary PDF with Signature [${signatureText}]`,
      timestamp: Date.now()
    });

    // Email to Co-Teachers
    coTeachersList.forEach((co, idx) => {
      newEmails.push({
        id: `esign-alert-co-${idx}-${Date.now()}`,
        studentId,
        studentName: targetStudent.name,
        recipientName: co.name || 'Co-Teacher',
        recipientEmail: co.email,
        date: dateStr,
        subject: `[E-Signed Alert] ${targetStudent.name} Progress Summary (${dateStr})`,
        body: `Dear ${co.name || 'Co-Teacher'},

This is an automated system notification copy.

Guardian ${targetStudent.parentName} has digitally e-signed the finalized Daily Progress Summary Report for ${targetStudent.name} on ${dateStr}.

--- SIGNATURE DETAILS ---
Date: ${dateFormatted}
Guardian E-Signature: "${signatureText}"
Verification Stamp: SECURE_ESIGN_${Date.now()}_SPED

You can review this inside the PDF Archive.

Best regards,
Special Education Portal Automation`,
        pdfContent: `E-Sign Verified: Digital Daily Summary PDF with Signature [${signatureText}]`,
        timestamp: Date.now() + 1 + idx
      });
    });

    // Update state and DB for simulated emails
    updateEmails([...newEmails, ...emails]);
    if (teacherUid) {
      newEmails.forEach(email => {
        saveEmailToDb(teacherUid, email).catch(console.error);
      });
    }
  };

  const handleUpdateStudentProfile = (updatedStudent: Student) => {
    // Detect document uploads
    const oldStudent = students.find((s) => s.id === updatedStudent.id);
    if (oldStudent) {
      if (updatedStudent.iepFile && (!oldStudent.iepFile || oldStudent.iepFile.name !== oldStudent.iepFile.name || oldStudent.iepFile.uploadedAt !== updatedStudent.iepFile.uploadedAt)) {
        addAppNotification(
          'IEP Document Uploaded',
          `New IEP document "${updatedStudent.iepFile.name}" was uploaded for ${updatedStudent.name}.`,
          'upload',
          updatedStudent.id,
          updatedStudent.name
        );
      }
      if (updatedStudent.behaviorPlanFile && (!oldStudent.behaviorPlanFile || oldStudent.behaviorPlanFile.name !== oldStudent.behaviorPlanFile.name || oldStudent.behaviorPlanFile.uploadedAt !== updatedStudent.behaviorPlanFile.uploadedAt)) {
        addAppNotification(
          'BIP Document Uploaded',
          `New Behavior Support Plan "${updatedStudent.behaviorPlanFile.name}" was uploaded for ${updatedStudent.name}.`,
          'upload',
          updatedStudent.id,
          updatedStudent.name
        );
      }
    }

    const updated = students.map((s) => s.id === updatedStudent.id ? updatedStudent : s);
    updateStudents(updated);

    if (firebaseUser && currentWorkspaceId) {
      saveStudentToDb(currentWorkspaceId, updatedStudent).catch(console.error);
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    const updated = students.filter((s) => s.id !== studentId);
    updateStudents(updated);

    if (firebaseUser && currentWorkspaceId) {
      deleteStudentFromDb(studentId).catch(console.error);
    }

    if (currentStudentId === studentId) {
      if (updated.length > 0) {
        setCurrentStudentId(updated[0].id);
      } else {
        setCurrentStudentId('');
      }
    }
    triggerToast('Student profile successfully deleted.', 'info');
  };

  const handleAddParentContactLog = async (logData: Omit<ParentContactLog, 'id' | 'timestamp' | 'teacherName'>) => {
    const newLog: ParentContactLog = {
      ...logData,
      id: `contact-log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      teacherName: teacherSettings?.teacherName || 'Lead Teacher'
    };
    
    const updatedLogs = [newLog, ...parentContactLogs];
    updateParentContactLogs(updatedLogs);
    
    if (firebaseUser && currentWorkspaceId) {
      await saveParentContactLogToDb(currentWorkspaceId, newLog);
    }
    triggerToast(`Logged contact entry for ${newLog.studentName}.`, 'success');
  };

  const handleDeleteParentContactLog = async (logId: string) => {
    const updatedLogs = parentContactLogs.filter(log => log.id !== logId);
    updateParentContactLogs(updatedLogs);
    
    if (firebaseUser) {
      try {
        await deleteParentContactLogFromDb(logId);
      } catch (err) {
        console.error('Error deleting contact log:', err);
      }
    }
    triggerToast(`Contact log entry deleted.`, 'info');
  };

  const handleApplyClasswideScoreRange = (min: number, max: number, minLabel: string, maxLabel: string) => {
    const updated = students.map((s) => {
      const updatedStudent = {
        ...s,
        scoreRange: {
          min,
          max,
          minLabel,
          maxLabel
        }
      };

      if (firebaseUser && currentWorkspaceId) {
        saveStudentToDb(currentWorkspaceId, updatedStudent).catch(console.error);
      }

      return updatedStudent;
    });

    updateStudents(updated);
    triggerToast(`Applied custom score range (${min}-${max}) class-wide to all students.`, 'success');
  };

  // Break Tracker helpers
  const handleAddBreak = (
    workingFor: string, 
    condition: string, 
    durationMinutes: number, 
    timeStr?: string, 
    status: 'pending' | 'completed' = 'pending',
    completedAt?: string
  ) => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const itemTime = timeStr || now.toTimeString().split(' ')[0].substring(0, 5);

    const newBreak: BreakLog = {
      id: `break-${Date.now()}`,
      studentId: currentStudentId,
      date: dateStr,
      time: itemTime,
      workingFor,
      condition,
      durationMinutes,
      status,
      completedAt
    };

    updateBreakLogs([...breakLogs, newBreak]);

    if (firebaseUser && currentWorkspaceId) {
      saveBreakLogToDb(currentWorkspaceId, newBreak).catch(console.error);
    }

    triggerToast(`Sensory/Reward break contract configured for ${activeStudent.name}.`, 'info');
  };

  const handleCompleteBreak = (breakId: string, completedTimeStr: string) => {
    const updated = breakLogs.map((b) => {
      if (b.id === breakId) {
        const completedBreak = {
          ...b,
          status: 'completed' as const,
          completedAt: completedTimeStr
        };

        if (firebaseUser && currentWorkspaceId) {
          saveBreakLogToDb(currentWorkspaceId, completedBreak).catch(console.error);
        }

        return completedBreak;
      }
      return b;
    });
    updateBreakLogs(updated);
    triggerToast(`Break milestone reached! Reward break logged for Jimmy. 🎉`, 'success');
  };

  const handleDeleteBreak = (breakId: string) => {
    updateBreakLogs(breakLogs.filter(b => b.id !== breakId));

    if (firebaseUser && db) {
      deleteDoc(doc(db, 'breakLogs', breakId)).catch(console.error);
    }
  };

  // Timer helpers
  const handleAddTimerLog = (category: 'behavior' | 'focus' | 'free_time' | 'break', durationSeconds: number, label: string) => {
    const newTimer: TimerLog = {
      id: `timer-${Date.now()}`,
      studentId: currentStudentId,
      date: new Date().toISOString().split('T')[0],
      category,
      durationSeconds,
      timestamp: Date.now(),
      label
    };

    updateTimerLogs([newTimer, ...timerLogs]);

    if (firebaseUser && currentWorkspaceId) {
      saveTimerLogToDb(currentWorkspaceId, newTimer).catch(console.error);
    }

    triggerToast(`Timer run successfully saved to ${activeStudent.name}'s behavioral record.`, 'info');
  };

  const handleDeleteTimerLog = (logId: string) => {
    updateTimerLogs(timerLogs.filter(t => t.id !== logId));

    if (firebaseUser && db) {
      deleteDoc(doc(db, 'timerLogs', logId)).catch(console.error);
    }
  };

  // --- AUTH FLOW HANDLERS ---
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    if (!auth) {
      setAuthError('Firebase Authentication is not available. Please connect to the internet or check your configuration.');
      setAuthLoading(false);
      return;
    }

    try {
      if (authIsSignUp) {
        await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        triggerToast("Account created successfully! Classroom initialized in Cloud.", "success");
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
        triggerToast("Welcome back! Private classroom synced successfully.", "success");
      }
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message || "Authentication failed. Please verify credentials.";
      if (err.code === 'auth/wrong-password') {
        friendlyMessage = "Incorrect password. Please try again.";
      } else if (err.code === 'auth/user-not-found') {
        friendlyMessage = "No account found with this email. Click register below to sign up!";
      } else if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = "This email is already registered. Please login instead.";
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = "Password is too weak. Please use at least 6 characters.";
      }
      setAuthError(friendlyMessage);
    } finally {
      setAuthLoading(false);
    }
  };

  // --- ADD STUDENT HANDLER ---
  const handleCreateStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const generatedParentCode = (newStudentParentCode.trim() || (newStudentName.trim().split(' ')[0] + Math.floor(100 + Math.random() * 900))).toUpperCase();

    const newStudent: Student = {
      id: `student-${Date.now()}`,
      name: newStudentName.trim(),
      parentCode: generatedParentCode,
      parentName: newStudentParentName.trim() || 'Parent / Guardian',
      parentEmail: newStudentParentEmail.trim() || 'guardian@example.com',
      parentName2: newStudentParentName2.trim() || undefined,
      parentEmail2: newStudentParentEmail2.trim() || undefined,
      isCoCaseload: newStudentIsCoCaseload,
      schedule: [
        { id: `sch-1-${Date.now()}`, time: '08:30', activity: 'Carpet Morning Meeting' },
        { id: `sch-2-${Date.now()}`, time: '09:00', activity: 'Reading & Phonics' },
        { id: `sch-3-${Date.now()}`, time: '10:00', activity: 'Guided Writing' },
        { id: `sch-4-${Date.now()}`, time: '10:30', activity: 'Sensory / Recess Break' },
        { id: `sch-5-${Date.now()}`, time: '11:00', activity: 'Hands-on Mathematics' },
        { id: `sch-6-${Date.now()}`, time: '12:00', activity: 'Lunch & Peer Play' },
        { id: `sch-7-${Date.now()}`, time: '13:00', activity: 'Quiet Desktop Reading' },
        { id: `sch-8-${Date.now()}`, time: '14:00', activity: 'Dismissal / Home Pack' }
      ],
      goals: ['Focus on task instruction card', 'Self-regulate when frustrated'],
      accommodations: ['Visual schedule on desk', 'Weighted wiggle cushion'],
      triggers: ['Sensory overload', 'Unstructured free times', 'Peer conflict'],
      behaviorsOfConcern: ['Vocal disruption', 'Task refusal', 'Physical aggression'],
      scoreRange: {
        min: classMinScore,
        max: classMaxScore,
        minLabel: classMinLabel,
        maxLabel: classMaxLabel
      }
    };

    const updatedRoster = [...students, newStudent];
    updateStudents(updatedRoster);
    setCurrentStudentId(newStudent.id);

    if (firebaseUser && currentWorkspaceId) {
      await saveStudentToDb(currentWorkspaceId, newStudent);
    }

    setShowAddStudentModal(false);
    triggerToast(`Created profile for ${newStudent.name}. Parent portal security code is ${newStudent.parentCode}!`, 'success');
  };

  const dynamicStyles = {
    '--school-primary': teacherSettings?.schoolPrimaryColor || '#0284c7',
    '--school-primary-hover': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}dd` : '#0369a1',
    '--school-secondary': teacherSettings?.schoolSecondaryColor || '#0f172a',
    '--school-accent': teacherSettings?.schoolAccentColor || '#10b981',
    '--school-bg': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}0d` : '#f0f9ff',
    '--school-light': teacherSettings?.schoolPrimaryColor ? `${teacherSettings.schoolPrimaryColor}20` : '#e0f2fe',
  } as React.CSSProperties;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800" style={dynamicStyles}>
      
      {/* GLOBAL HEADER BAR */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-30 shadow-3xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo / Branding */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center bg-emerald-50 p-1.5 rounded-xl border border-emerald-100 shadow-3xs">
              <TracksIllustration size="sm" />
            </div>
            <div>
              <h1 className="font-sans font-bold text-slate-900 text-base leading-none">Tracks Towards Target</h1>
              <span className="font-sans text-3xs font-semibold text-emerald-600 uppercase tracking-widest block mt-1">Behavior Tracker</span>
            </div>
          </div>

          {/* Central Actions & Authenticator Section */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto md:justify-end">
            {/* Global View Switcher */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => {
                  setCurrentView('teacher');
                  setParentStudentId(null);
                }}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'teacher' 
                    ? 'bg-white text-slate-800 shadow-3xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserSquare className="w-4 h-4 text-sky-500" /> Teacher Workspace
              </button>
              <button
                onClick={() => setCurrentView('parent_login')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'parent_login' || currentView === 'parent_portal'
                    ? 'bg-white text-slate-800 shadow-3xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className="w-4 h-4 text-emerald-500" /> Parent Portal
              </button>
            </div>

            {/* Co-teacher Workspace Switcher */}
            {firebaseUser && sharedWorkspaces.length > 0 && (
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                <Users className="w-3.5 h-3.5 text-sky-500" />
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Classroom:</span>
                <select
                  value={activeWorkspaceUserId || firebaseUser.uid}
                  onChange={(e) => {
                    setActiveWorkspaceUserId(e.target.value);
                  }}
                  className="bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-0 cursor-pointer pr-1"
                >
                  <option value={firebaseUser.uid}>Primary (You)</option>
                  {sharedWorkspaces.map((ws) => (
                    <option key={ws.userId} value={ws.userId}>
                      {ws.teacherName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Notification Bell Widget */}
            <div className="relative flex items-center pr-2">
              <button
                onClick={() => setShowNotificationDrawer(!showNotificationDrawer)}
                className="relative p-2 text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="System Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white transform translate-x-1/3 -translate-y-1/3 bg-rose-500 rounded-full animate-pulse">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Menu */}
              <AnimatePresence>
                {showNotificationDrawer && (
                  <>
                    {/* Overlay to close */}
                    <div 
                      className="fixed inset-0 z-40 bg-transparent" 
                      onClick={() => setShowNotificationDrawer(false)} 
                    />
                    
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-11 z-50 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden text-left"
                    >
                      {/* Header */}
                      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <Bell className="w-4 h-4 text-slate-800" />
                          <span className="font-sans font-bold text-slate-800 text-xs">Classroom Alerts</span>
                        </div>
                        <div className="flex gap-2">
                          {notifications.filter(n => !n.read).length > 0 && (
                            <button
                              onClick={() => {
                                setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                                triggerToast("All notifications marked as read.", "success");
                              }}
                              className="text-[10px] font-semibold text-sky-650 hover:text-sky-700 cursor-pointer"
                            >
                              Mark read
                            </button>
                          )}
                          {notifications.length > 0 && (
                            <button
                              onClick={() => {
                                setNotifications([]);
                                triggerToast("Notification history cleared.", "info");
                              }}
                              className="text-[10px] font-semibold text-rose-500 hover:text-rose-600 cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center space-y-1">
                            <p className="text-xs font-semibold text-slate-400">All quiet here! 🌿</p>
                            <p className="text-[10px] text-slate-400">You have no active notifications.</p>
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div 
                              key={notif.id}
                              onClick={() => {
                                setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
                                if (notif.studentId) {
                                  setCurrentStudentId(notif.studentId);
                                }
                                setShowNotificationDrawer(false);
                              }}
                              className={`p-3.5 hover:bg-slate-50/50 transition-all cursor-pointer text-left block ${!notif.read ? 'bg-sky-50/30' : ''}`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span className={`p-1.5 rounded-lg text-xs mt-0.5 ${
                                  notif.type === 'upload' ? 'bg-amber-50 text-amber-500' :
                                  notif.type === 'comment' ? 'bg-sky-50 text-sky-500' :
                                  notif.type === 'chat' ? 'bg-purple-50 text-purple-500' :
                                  'bg-slate-100 text-slate-500'
                                }`}>
                                  {notif.type === 'upload' ? '📄' : notif.type === 'comment' ? '💬' : notif.type === 'chat' ? '✉️' : '⚙️'}
                                </span>
                                <div className="space-y-0.5 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="block text-2xs font-bold text-slate-800 leading-tight">{notif.title}</span>
                                    {!notif.read && <span className="w-1.5 h-1.5 bg-sky-500 rounded-full shrink-0" />}
                                  </div>
                                  <p className="text-[10px] text-slate-600 leading-relaxed">{notif.body}</p>
                                  <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono mt-1">
                                    <span>{notif.studentName || 'Classroom'}</span>
                                    <span>{new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Footer/Settings Shortcut */}
                      <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Alerts are {notificationsEnabled ? 'ON' : 'MUTED'}</span>
                        <button
                          onClick={toggleNotifications}
                          className="text-[10px] font-bold text-slate-700 hover:text-slate-800 underline cursor-pointer"
                        >
                          {notificationsEnabled ? 'Mute' : 'Unmute'}
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Firebase Account Widget */}
            <div className="flex items-center gap-2 pl-4 sm:border-l sm:border-slate-150">
              {authLoading ? (
                <div className="flex items-center gap-1.5 text-2xs text-slate-400 font-medium">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-500" /> Verifying Connection...
                </div>
              ) : firebaseUser ? (
                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <span className="block text-[10px] font-bold text-slate-800 leading-none">{firebaseUser.email}</span>
                    <span className="text-[9px] text-emerald-500 font-semibold flex items-center justify-end gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> Cloud Synced
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      signOut(auth);
                      triggerToast("Signed out of classroom workspace.", "info");
                    }}
                    title="Sign Out"
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthError('');
                    setShowAuthModal(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-sans text-2xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5 text-sky-400" /> Sign In / Register
                </button>
              )}
            </div>
          </div>

        </div>
      </header>

      {/* AUTOMATION FLOATING TOASTS */}
      <AnimatePresence>
        {automationToast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 text-white rounded-2xl shadow-xl p-4 border border-slate-800 flex items-start gap-3"
          >
            {automationToast.type === 'success' ? (
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
            ) : (
              <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <span className="block text-2xs font-mono font-bold uppercase text-slate-400 tracking-wider">System Automation Alert</span>
              <p className="font-sans text-xs text-slate-100 leading-relaxed font-medium">
                {automationToast.msg}
              </p>
            </div>
            <button 
              onClick={() => setAutomationToast(prev => ({ ...prev, show: false }))}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEWPORT CONTROLLER */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <AnimatePresence mode="wait">
          
          {/* VIEW A: TEACHER WORKSPACE */}
          {currentView === 'teacher' && (
            <motion.div
              key="teacher"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8"
            >
              {/* SIDEBAR: STUDENT LIST & PROFILE SELECTION */}
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                    <span className="text-3xs font-bold uppercase tracking-wider text-gray-400">Classroom Roster</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewStudentName('');
                        setNewStudentParentName('');
                        setNewStudentParentEmail('');
                        setNewStudentParentCode('');
                        setShowAddStudentModal(true);
                      }}
                      className="p-1 text-sky-500 hover:text-sky-650 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer flex items-center gap-0.5 text-3xs font-bold uppercase tracking-wider"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Student
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Primary Caseload Section */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-3xs font-black uppercase tracking-wider text-slate-400 px-1 py-1 bg-slate-50/50 rounded-lg">
                        <span className="flex items-center gap-1">💼 My Case-load</span>
                        <span className="bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded-full font-sans font-bold">
                          {students.filter(s => !s.isCoCaseload).length}
                        </span>
                      </div>
                      
                      {students.filter(s => !s.isCoCaseload).length === 0 ? (
                        <p className="text-[10px] text-slate-400 italic pl-1.5 py-2">No students in your primary caseload.</p>
                      ) : (
                        students.filter(s => !s.isCoCaseload).map((student) => {
                          const isSelected = student.id === currentStudentId;
                          // Calculate today's logs count
                          const todayLogsCount = behaviorLogs.filter(
                            (l) => l.studentId === student.id && l.date === new Date().toISOString().split('T')[0]
                          ).length;

                          return (
                            <div
                              key={student.id}
                              className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                                  : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                              } ${student.isAbsent ? 'opacity-70' : ''}`}
                              onClick={() => setCurrentStudentId(student.id)}
                            >
                              <div className="flex justify-between items-start gap-1">
                                <div className="flex items-center gap-2 min-w-0">
                                  {/* Left sidebar mini-avatar */}
                                  <div className="shrink-0">
                                    {student.profilePic ? (
                                      student.profilePic.startsWith('data:image') ? (
                                        <img 
                                          src={student.profilePic} 
                                          alt={student.name} 
                                          className="w-7 h-7 rounded-full object-cover border border-slate-100/50 shadow-3xs"
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <div className="w-7 h-7 rounded-full bg-sky-50 border border-sky-100/50 flex items-center justify-center text-xs shadow-3xs">
                                          {student.profilePic}
                                        </div>
                                      )
                                    ) : (
                                      <div className={`w-7 h-7 rounded-full font-sans font-bold text-[10px] flex items-center justify-center border shadow-3xs ${
                                        isSelected 
                                          ? 'bg-sky-400 text-white border-sky-350' 
                                          : 'bg-slate-100 text-slate-500 border-slate-200'
                                      }`}>
                                        {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <h3 className={`font-sans font-semibold text-xs leading-none truncate max-w-[100px] sm:max-w-[120px] ${student.isAbsent ? 'line-through text-slate-400' : ''}`}>
                                      {student.name}
                                    </h3>
                                    <span className={`text-[9px] font-mono mt-1 block font-medium ${isSelected ? 'text-sky-150' : 'text-slate-400'}`}>
                                      Code: {student.parentCode}
                                    </span>
                                  </div>
                                </div>
                                {todayLogsCount > 0 && (
                                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm shrink-0 ${
                                    isSelected ? 'bg-sky-400 text-white' : 'bg-sky-50 text-sky-600 border border-sky-100/30'
                                  }`}>
                                    {todayLogsCount} logs
                                  </span>
                                )}
                              </div>

                              {/* Quick Add Log shortcut */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerLogFormPopup(student.id);
                                }}
                                className={`w-full mt-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-sans font-bold rounded-md shadow-3xs flex items-center justify-center gap-1 transition-all ${
                                  isSelected ? 'bg-sky-600 hover:bg-sky-700 text-white border-transparent' : ''
                                }`}
                              >
                                <Plus className="w-3 h-3" /> Quick Rating Entry
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Co-Caseload Section */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-3xs font-black uppercase tracking-wider text-slate-400 px-1 py-1 bg-slate-50/50 rounded-lg">
                        <span className="flex items-center gap-1">🤝 My Co-Caseload</span>
                        <span className="bg-slate-200 text-slate-600 px-1.5 py-0.2 rounded-full font-sans font-bold">
                          {students.filter(s => s.isCoCaseload).length}
                        </span>
                      </div>
                      
                      {students.filter(s => s.isCoCaseload).length === 0 ? (
                        <p className="text-[10px] text-slate-400 italic pl-1.5 py-2">No students in your co-caseload.</p>
                      ) : (
                        students.filter(s => s.isCoCaseload).map((student) => {
                          const isSelected = student.id === currentStudentId;
                          // Calculate today's logs count
                          const todayLogsCount = behaviorLogs.filter(
                            (l) => l.studentId === student.id && l.date === new Date().toISOString().split('T')[0]
                          ).length;

                          return (
                            <div
                              key={student.id}
                              className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-sky-500 border-sky-500 text-white shadow-xs'
                                  : 'bg-white border-slate-100 text-slate-700 hover:bg-slate-50'
                              } ${student.isAbsent ? 'opacity-70' : ''}`}
                              onClick={() => setCurrentStudentId(student.id)}
                            >
                              <div className="flex justify-between items-start gap-1">
                                <div className="flex items-center gap-2 min-w-0">
                                  {/* Left sidebar mini-avatar */}
                                  <div className="shrink-0">
                                    {student.profilePic ? (
                                      student.profilePic.startsWith('data:image') ? (
                                        <img 
                                          src={student.profilePic} 
                                          alt={student.name} 
                                          className="w-7 h-7 rounded-full object-cover border border-slate-100/50 shadow-3xs"
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <div className="w-7 h-7 rounded-full bg-sky-50 border border-sky-100/50 flex items-center justify-center text-xs shadow-3xs">
                                          {student.profilePic}
                                        </div>
                                      )
                                    ) : (
                                      <div className={`w-7 h-7 rounded-full font-sans font-bold text-[10px] flex items-center justify-center border shadow-3xs ${
                                        isSelected 
                                          ? 'bg-sky-400 text-white border-sky-350' 
                                          : 'bg-slate-100 text-slate-500 border-slate-200'
                                      }`}>
                                        {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <h3 className={`font-sans font-semibold text-xs leading-none truncate max-w-[100px] sm:max-w-[120px] ${student.isAbsent ? 'line-through text-slate-400' : ''}`}>
                                      {student.name}
                                    </h3>
                                    <span className={`text-[9px] font-mono mt-1 block font-medium ${isSelected ? 'text-sky-150' : 'text-slate-400'}`}>
                                      Code: {student.parentCode}
                                    </span>
                                  </div>
                                </div>
                                {todayLogsCount > 0 && (
                                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm shrink-0 ${
                                    isSelected ? 'bg-sky-400 text-white' : 'bg-sky-50 text-sky-600 border border-sky-100/30'
                                  }`}>
                                    {todayLogsCount} logs
                                  </span>
                                )}
                              </div>

                              {/* Quick Add Log shortcut */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerLogFormPopup(student.id);
                                }}
                                className={`w-full mt-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-sans font-bold rounded-md shadow-3xs flex items-center justify-center gap-1 transition-all ${
                                  isSelected ? 'bg-sky-600 hover:bg-sky-700 text-white border-transparent' : ''
                                }`}
                              >
                                <Plus className="w-3 h-3" /> Quick Rating Entry
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>

                {/* VISUAL SHORTCUT CARD */}
                <div className="p-4 bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-2xl shadow-xs relative overflow-hidden space-y-2.5">
                  <div className="absolute right-[-10px] bottom-[-10px] text-indigo-700/30 pointer-events-none">
                    <Heart className="w-24 h-24 stroke-1" />
                  </div>
                  <span className="font-mono text-4xs font-bold uppercase tracking-widest text-indigo-300">Classroom Support</span>
                  <h4 className="font-sans font-bold text-xs leading-snug">IEP Accommodation Syncing</h4>
                  <p className="font-sans text-[10px] text-slate-300 leading-normal">
                    IEP goals, timing parameters, and rewards mapped inside individual student profiles synchronize dynamically to parental portals on finalization.
                  </p>
                </div>
              </div>

              {/* MAIN BODY: WORKSPACE TABS */}
              <div className="lg:col-span-3 space-y-6">
                
                {/* Visual Tab controller headers */}
                <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-start">
                  {/* Left Group: Global Navigation (Off to the side by itself) */}
                  <div className="bg-white p-1.5 rounded-2xl border border-gray-100 shadow-3xs flex gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTeacherTab('home')}
                      className={`text-2xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                        activeTeacherTab === 'home'
                          ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      🏠 home
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTeacherTab('settings')}
                      className={`text-2xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer ${
                        activeTeacherTab === 'settings'
                          ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                      title="General Workspace Settings"
                    >
                      <Settings className="w-3.5 h-3.5" /> Workspace Config
                    </button>
                  </div>

                  {/* Right Group: Student Profile Navigation (Only appears when in a student profile) */}
                  {activeTeacherTab !== 'home' && activeTeacherTab !== 'settings' && (
                    <div className="bg-white p-1.5 rounded-2xl border border-gray-100 shadow-3xs flex-1 flex flex-wrap items-center gap-1 animate-fade-in">
                      {/* Active student context label */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-school-bg text-school-primary rounded-xl border border-school-primary/10 mr-1 shrink-0">
                        <div className="w-4 h-4 rounded-full bg-school-primary text-white text-[9px] font-sans font-bold flex items-center justify-center">
                          {activeStudent?.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-2xs font-bold font-sans truncate max-w-[110px]">{activeStudent?.name}</span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('tracker')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            activeTeacherTab === 'tracker' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Behavior Tracker
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('grow_glow')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            activeTeacherTab === 'grow_glow' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Grow & Glow Card
                        </button>

                        {teacherSettings.enabledTabs.timer && (
                          <button
                            type="button"
                            onClick={() => setActiveTeacherTab('timer')}
                            className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                              activeTeacherTab === 'timer' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            Observation Timer
                          </button>
                        )}

                        {teacherSettings.enabledTabs.breaks && (
                          <button
                            type="button"
                            onClick={() => setActiveTeacherTab('breaks')}
                            className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                              activeTeacherTab === 'breaks' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                            }`}
                          >
                            Student Breaks
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('analytics')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            activeTeacherTab === 'analytics' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Charts & Trends
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('reports')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            activeTeacherTab === 'reports' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          PDF Summaries
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('pdf_archive')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                            activeTeacherTab === 'pdf_archive' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          📂 PDF Archive
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('chat')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                            activeTeacherTab === 'chat' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <MessageSquare className="w-3 h-3" /> Chat Center
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('emails')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                            activeTeacherTab === 'emails' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <Mail className="w-3 h-3" /> Email Logs
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('contact_log')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                            activeTeacherTab === 'contact_log' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          📞 Contact Log
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTeacherTab('profile')}
                          className={`text-2xs font-semibold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                            activeTeacherTab === 'profile' ? 'bg-school-primary hover:bg-school-primary-hover text-white shadow-xs' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          Customize Student
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* TAB WINDOW 0: HOME SCREEN */}
                {activeTeacherTab === 'home' && (
                  <div className="space-y-6 animate-fade-in">
                    {/* Welcome banner & Stats summary */}
                    <div className="bg-gradient-to-br from-school-primary to-school-secondary text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-school-light text-3xs font-bold uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-md w-fit mb-1">
                          🏫 {teacherSettings?.schoolName || 'Successville Elementary'}
                        </div>
                        <h2 className="font-sans font-bold text-xl leading-snug">
                          Welcome Back, {teacherSettings?.teacherName || 'Teacher'}!
                        </h2>
                        <p className="font-sans text-xs text-slate-200">
                          Here is today's overview for your special education classroom. Easily manage documents, parent contacts, and track daily Grow & Glow summaries.
                        </p>
                      </div>
                      <div className="flex gap-4 shrink-0 bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xs text-center">
                        <div>
                          <p className="text-2xs font-bold uppercase tracking-widest text-slate-200">Roster</p>
                          <p className="text-lg font-bold font-mono">{students.length}</p>
                        </div>
                        <div className="w-px bg-white/20 self-stretch" />
                        <div>
                          <p className="text-2xs font-bold uppercase tracking-widest text-slate-200">G&G Completed</p>
                          <p className="text-lg font-bold font-mono">
                            {(() => {
                              const todayDateStr = new Date().toISOString().split('T')[0];
                              const completed = students.filter(s => {
                                const gg = growGlowDaily.find(g => g.studentId === s.id && g.date === todayDateStr);
                                return gg && gg.glow && gg.glow.trim() && gg.grow && gg.grow.trim();
                              }).length;
                              return `${completed}/${students.length}`;
                            })()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* IEP Conference Reminders Banner */}
                    {(() => {
                      const studentsDueSoon = students.filter(s => {
                        if (!s.iepConferenceDueDate) return false;
                        const days = getDaysUntilIep(s.iepConferenceDueDate);
                        return days !== null && days <= 10;
                      });
                      
                      if (studentsDueSoon.length === 0) return null;
                      
                      return (
                        <div className="bg-red-50/55 border border-red-200/50 p-5 rounded-3xl space-y-3 animate-fade-in" id="iep-home-reminders">
                          <div className="flex items-center gap-2 text-red-800">
                            <AlertCircle className="w-5 h-5 text-red-500 animate-pulse" />
                            <h4 className="font-sans font-bold text-sm">Action Required: IEP Conference Reminders</h4>
                          </div>
                          <p className="font-sans text-xs text-red-700 leading-normal">
                            The following student profiles have active IEP conferences due within the next 10 days. Ensure pre-conference reviews and parents are notified:
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
                            {studentsDueSoon.map(student => {
                              const days = getDaysUntilIep(student.iepConferenceDueDate);
                              const isOverdue = days !== null && days < 0;
                              const isToday = days === 0;
                              
                              return (
                                <div 
                                  key={student.id} 
                                  onClick={() => {
                                    setCurrentStudentId(student.id);
                                    setActiveTeacherTab('contact_log');
                                  }}
                                  className="bg-white p-3 rounded-2xl border border-red-100 flex items-center justify-between shadow-3xs hover:shadow-2xs transition-all cursor-pointer"
                                  title="Click to select student and open Contact Log"
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 font-extrabold flex items-center justify-center text-xs border border-red-100">
                                      {student.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <h5 className="font-sans font-bold text-slate-800 text-xs">{student.name}</h5>
                                      <p className="font-sans text-3xs text-slate-400">Due: {student.iepConferenceDueDate}</p>
                                    </div>
                                  </div>
                                  
                                  <div className="text-right">
                                    <span className={`inline-block px-2.5 py-1 rounded-xl text-3xs font-bold ${
                                      isOverdue 
                                        ? 'bg-red-500 text-white shadow-2xs' 
                                        : isToday 
                                          ? 'bg-amber-500 text-white animate-pulse shadow-2xs' 
                                          : 'bg-red-100/70 text-red-800 border border-red-200/40'
                                    }`}>
                                      {isOverdue 
                                        ? `Overdue by ${Math.abs(days)}d` 
                                        : isToday 
                                          ? 'Due Today!' 
                                          : `In ${days} days`}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}



                    {/* Section: Student Roster Cards with uploads status */}
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2 border-b border-gray-100 gap-3">
                        <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-sky-500" /> Classroom Profiles & Document Audit
                        </h3>
                        
                        {/* Attendance Toggle Button */}
                        <button
                          type="button"
                          onClick={() => setIsAttendanceMode(!isAttendanceMode)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                            isAttendanceMode
                              ? 'bg-amber-500 hover:bg-amber-600 text-white border-transparent shadow-3xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-3xs'
                          }`}
                        >
                          <CheckCircle className={`w-4 h-4 ${isAttendanceMode ? 'text-white animate-pulse' : 'text-slate-400'}`} />
                          {isAttendanceMode ? 'Exit Attendance Selection' : 'Attendance'}
                        </button>
                      </div>

                      {/* Attendance mode helper banner */}
                      {isAttendanceMode && (
                        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between gap-3 text-2xs text-amber-800 animate-fade-in">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            <p className="leading-relaxed">
                              <strong>Attendance Selection Active</strong>: Click on any student's card to toggle their attendance status (🛑 Absent / ✅ Present). Absent students will be blurred on the home screen and marked absent on reports.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsAttendanceMode(false)}
                            className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-md cursor-pointer text-[10px]"
                          >
                            Done
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {students.map((student) => {
                          const isIepUploaded = !!student.iepFile;
                          const isBipUploaded = !!student.behaviorPlanFile;
                          const hasPhoneAndAddress = !!(student.parentPhone && student.parentAddress);
                          const hasGgToday = (() => {
                            const todayDateStr = new Date().toISOString().split('T')[0];
                            const gg = growGlowDaily.find(g => g.studentId === student.id && g.date === todayDateStr);
                            return !!(gg && gg.glow && gg.glow.trim() && gg.grow && gg.grow.trim());
                          })();

                          return (
                            <div 
                              key={student.id} 
                              className={`bg-white border transition-all flex flex-col justify-between space-y-4 relative text-slate-700 rounded-2xl p-5 hover:shadow-xs ${
                                student.isAbsent ? 'border-rose-150 bg-rose-50/10' : 'border-slate-150'
                              }`}
                            >
                              {/* Direct Attendance Action Button (Always Accessible) */}
                              <div className="absolute top-4 right-4 z-10">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStudentProfile({ ...student, isAbsent: !student.isAbsent });
                                  }}
                                  className={`px-2 py-1 rounded-md text-[10px] font-sans font-bold uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1 shadow-3xs ${
                                    student.isAbsent
                                      ? 'bg-rose-500 hover:bg-rose-600 text-white border-transparent'
                                      : 'bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-400 border-slate-200'
                                  }`}
                                  title={student.isAbsent ? "Click to mark as Present" : "Click to mark as Absent"}
                                >
                                  <span>{student.isAbsent ? 'Absent 🛑' : 'Present'}</span>
                                </button>
                              </div>

                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  {/* Student Photo Avatar */}
                                  <div className="shrink-0">
                                    {student.profilePic ? (
                                      student.profilePic.startsWith('data:image') ? (
                                        <img 
                                          src={student.profilePic} 
                                          alt={student.name} 
                                          className={`w-10 h-10 rounded-full object-cover border border-slate-100 shadow-3xs ${student.isAbsent ? 'opacity-70' : ''}`}
                                          referrerPolicy="no-referrer"
                                        />
                                      ) : (
                                        <div className={`w-10 h-10 rounded-full bg-sky-50 border border-sky-100/50 flex items-center justify-center text-lg shadow-3xs ${student.isAbsent ? 'opacity-70' : ''}`}>
                                          {student.profilePic}
                                        </div>
                                      )
                                    ) : (
                                      <div className={`w-10 h-10 rounded-full bg-slate-100 text-slate-500 font-sans font-bold text-xs flex items-center justify-center border border-slate-250 shadow-3xs ${student.isAbsent ? 'opacity-70' : ''}`}>
                                        {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                                      </div>
                                    )}
                                  </div>

                                  <div>
                                    <h4 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentStudentId(student.id);
                                        setActiveTeacherTab('profile');
                                      }}
                                      className={`font-sans font-bold text-sm hover:text-sky-600 transition-colors cursor-pointer ${
                                        student.isAbsent ? 'text-slate-500 line-through' : 'text-slate-800'
                                      }`}
                                      title="Click to view student profile"
                                    >
                                      {student.name}
                                    </h4>
                                    <span className="text-[10px] text-slate-400 font-mono">Code: {student.parentCode}</span>
                                  </div>
                                </div>

                                <div className="space-y-1.5 text-2xs">
                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${isIepUploaded ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    <span className="text-slate-500 font-medium">IEP:</span>
                                    <span className={isIepUploaded ? 'text-emerald-700 font-semibold truncate max-w-[120px]' : 'text-amber-700'}>
                                      {isIepUploaded ? `Uploaded (${student.iepFile?.name})` : 'Missing Document'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${isBipUploaded ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    <span className="text-slate-500 font-medium">BIP:</span>
                                    <span className={isBipUploaded ? 'text-emerald-700 font-semibold truncate max-w-[120px]' : 'text-amber-700'}>
                                      {isBipUploaded ? `Uploaded (${student.behaviorPlanFile?.name})` : 'Missing Document'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${hasPhoneAndAddress ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    <span className="text-slate-500 font-medium">Parent Contact:</span>
                                    <span className={hasPhoneAndAddress ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                                      {hasPhoneAndAddress ? 'Phone & Address Added' : 'Missing Details'}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <span className={`w-2 h-2 rounded-full ${hasGgToday ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                    <span className="text-slate-500 font-medium">Today's G&G:</span>
                                    <span className={hasGgToday ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                                      {hasGgToday ? '🌟 Completed' : '🌱 Draft Missing'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Card Action footer (changes if isAttendanceMode is active) */}
                              {isAttendanceMode ? (
                                <div className="pt-3 border-t border-slate-100">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation(); // Avoid double toggling card onClick
                                      handleUpdateStudentProfile({ ...student, isAbsent: !student.isAbsent });
                                    }}
                                    className={`w-full py-1.5 font-sans text-2xs font-bold rounded-lg border transition-all text-center cursor-pointer ${
                                      student.isAbsent
                                        ? 'bg-rose-100 hover:bg-rose-200 text-rose-700 border-rose-200'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                    }`}
                                  >
                                    {student.isAbsent ? '🛑 Marked Absent' : '✅ Marked Present'}
                                  </button>
                                </div>
                              ) : (
                                <div className="pt-3 border-t border-slate-100 flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCurrentStudentId(student.id);
                                      setActiveTeacherTab('profile');
                                    }}
                                    className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-sans text-2xs font-bold rounded-lg border border-slate-200 transition-colors cursor-pointer text-center"
                                  >
                                    Edit Profile
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHomeEditGgStudentId(student.id);
                                      const gg = growGlowDaily.find(g => g.studentId === student.id && g.date === new Date().toISOString().split('T')[0]);
                                      setHomeGlowInput(gg?.glow || '');
                                      setHomeGrowInput(gg?.grow || '');
                                    }}
                                    className="flex-1 py-1.5 bg-sky-500 hover:bg-sky-600 text-white font-sans text-2xs font-bold rounded-lg transition-colors cursor-pointer text-center"
                                  >
                                    G&G Card
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Inline Grow & Glow edit modal dialog overlay */}
                    {homeEditGgStudentId && (() => {
                      const student = students.find(s => s.id === homeEditGgStudentId);
                      if (!student) return null;
                      return (
                        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
                          <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-150 space-y-4 text-slate-700"
                          >
                            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                              <h4 className="font-sans font-bold text-slate-800 text-sm">
                                Grow & Glow Card: {student.name}
                              </h4>
                              <button 
                                type="button" 
                                onClick={() => setHomeEditGgStudentId(null)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  🌟 Glow (Positive highlights)
                                </label>
                                <textarea
                                  value={homeGlowInput}
                                  onChange={(e) => setHomeGlowInput(e.target.value)}
                                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 min-h-[70px] bg-white text-slate-800"
                                  placeholder="What did they excel in today?"
                                />
                              </div>

                              <div>
                                <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  🌱 Grow (Focal/Support areas)
                                </label>
                                <textarea
                                  value={homeGrowInput}
                                  onChange={(e) => setHomeGrowInput(e.target.value)}
                                  className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 min-h-[70px] bg-white text-slate-800"
                                  placeholder="What are we working on?"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => setHomeEditGgStudentId(null)}
                                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const todayDateStr = new Date().toISOString().split('T')[0];
                                  const existingIdx = growGlowDaily.findIndex((g) => g.studentId === student.id && g.date === todayDateStr);
                                  const updated = [...growGlowDaily];
                                  
                                  if (existingIdx >= 0) {
                                    updated[existingIdx] = {
                                      ...updated[existingIdx],
                                      glow: homeGlowInput,
                                      grow: homeGrowInput
                                    };
                                  } else {
                                    updated.push({
                                      studentId: student.id,
                                      date: todayDateStr,
                                      glow: homeGlowInput,
                                      grow: homeGrowInput,
                                      finalized: false
                                    });
                                  }
                                  updateGrowGlowDaily(updated);
                                  
                                  // Call sync to DB if user is logged in
                                  if (firebaseUser && currentWorkspaceId) {
                                    const record = updated.find(g => g.studentId === student.id && g.date === todayDateStr);
                                    if (record) {
                                      saveGrowGlowDailyToDb(currentWorkspaceId, record).catch(console.error);
                                    }
                                  }

                                  triggerToast(`Grow & Glow draft updated for ${student.name}`, 'success');
                                  setHomeEditGgStudentId(null);
                                }}
                                className="px-3.5 py-2 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                              >
                                Save Draft
                              </button>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* TAB WINDOW A: TRACKER FEED */}
                {activeTeacherTab === 'tracker' && (
                  <div className="space-y-6">
                    {/* Header Banner */}
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h2 className="font-sans font-bold text-slate-800 text-base">Behavior Timeline: {activeStudent.name}</h2>
                        <span className="font-sans text-xs text-gray-400">Log periodic behavior ratings and monitor live entries</span>
                      </div>
                      
                      <button
                        onClick={() => triggerLogFormPopup(activeStudent.id)}
                        className="py-2 px-4 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-xs text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" /> Log Behavior Rating
                      </button>
                    </div>

                    {/* Feed Container */}
                    <div className="space-y-4">
                      {behaviorLogs.filter((log) => log.studentId === activeStudent.id).length === 0 ? (
                        <div className="bg-white p-12 text-center border border-dashed border-gray-200 rounded-2xl">
                          <Smile className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                          <h4 className="font-sans font-medium text-slate-700 text-sm">No behavior ratings recorded today</h4>
                          <p className="font-sans text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                            Click "Log Behavior Rating" above to input scores, descriptions, triggers, and comments.
                          </p>
                        </div>
                      ) : (
                        behaviorLogs
                          .filter((log) => log.studentId === activeStudent.id)
                          .sort((a, b) => b.timestamp - a.timestamp) // newest first
                          .map((log) => {
                            const isPositive = log.score >= (activeStudent.scoreRange.max + activeStudent.scoreRange.min) / 2;
                            return (
                              <div key={log.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs space-y-4 hover:border-slate-200 transition-all">
                                <div className="flex justify-between items-start gap-4">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-sans font-semibold text-xs text-slate-800">
                                        {log.activity}
                                      </span>
                                      <span className="text-3xs text-gray-400 font-mono">
                                        {log.date} at {log.time}
                                      </span>
                                    </div>
                                    <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-mono mt-1.5 inline-block font-semibold">
                                      Setting: {log.setting}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className={`w-8.5 h-8.5 rounded-full flex items-center justify-center font-mono font-bold text-sm ${
                                      isPositive ? 'bg-sky-50 text-sky-600 border border-sky-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
                                    }`}>
                                      {log.score}
                                    </span>
                                  </div>
                                </div>

                                <div className="p-3 bg-slate-50 border border-slate-100/50 rounded-xl text-xs text-slate-700 leading-relaxed font-medium">
                                  {log.comment || <span className="text-slate-400 italic">No teacher observations recorded.</span>}
                                </div>

                                {/* Checklist Items mapping */}
                                <div className="flex flex-wrap gap-1.5">
                                  {log.triggers.map((t) => (
                                    <span key={t} className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100/30 rounded-md">
                                      ⚡ Trigger: {t}
                                    </span>
                                  ))}
                                  {log.behaviorsOfConcern.map((c) => (
                                    <span key={c} className="text-[10px] px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100/30 rounded-md">
                                      ⚠️ Target Behavior: {c}
                                    </span>
                                  ))}
                                </div>

                                {/* Discussion thread with guardian */}
                                {log.parentReplies.length > 0 && (
                                  <div className="pt-3 border-t border-slate-100 space-y-2">
                                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Parent-Teacher Discussion</span>
                                    {log.parentReplies.map((rep) => (
                                      <div key={rep.id} className="p-2.5 bg-sky-50/50 rounded-lg border border-sky-100/20 text-xs">
                                        <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                                          <span className="font-bold text-sky-700">{rep.author} (Parent)</span>
                                          <span>{new Date(rep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="font-sans text-slate-600 font-medium">{rep.text}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}

                {/* TAB WINDOW B: GROW & GLOW EDIT VIEW */}
                {activeTeacherTab === 'grow_glow' && (
                  <div className="space-y-6">
                    {/* Visual Parent Empathy Reminder */}
                    <div className="bg-gradient-to-r from-amber-50 to-rose-50 p-5 rounded-2xl border border-amber-100/50 flex gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-3xs text-amber-500 font-semibold text-xs shrink-0 h-9 w-9 flex items-center justify-center">
                        💡
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-sans font-bold text-slate-800 text-xs">IEP Empathy Reminder: Look for the Glow!</h4>
                        <p className="font-sans text-xs text-slate-600 leading-relaxed">
                          Remember to find something positive each day to write in the <strong>Glow box</strong>, even if it's as simple as <em>"smiled at a friend during carpet circle"</em> or <em>"helped wipe down the snack bench"</em>. Parents read these cards closely and love reading positive highlights about their children!
                        </p>
                      </div>
                    </div>

                    {/* Editor Form */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4 relative overflow-hidden">
                      {activeStudent.isAbsent && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 bg-white/50 backdrop-blur-3xs">
                          <div className="rotate-[-12deg] border-4 border-rose-500/50 text-rose-500/50 text-4xl sm:text-6xl font-black tracking-widest uppercase px-6 py-3 rounded-xl">
                            ABSENT
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                        <h3 className="font-sans font-semibold text-slate-800 text-sm">Grow & Glow Editor ({activeStudent.name})</h3>
                        <span className="font-sans text-xs text-slate-400">Compile daily summaries</span>
                      </div>

                      {/* We find or build a daily summaries entry for YYYY-MM-DD */}
                      {(() => {
                        const todayDateStr = new Date().toISOString().split('T')[0];
                        const dayGG = growGlowDaily.find((g) => g.studentId === activeStudent.id && g.date === todayDateStr) || {
                          studentId: activeStudent.id,
                          date: todayDateStr,
                          grow: '',
                          glow: '',
                          finalized: false
                        };

                        const handleSaveGG = (glow: string, grow: string) => {
                          const existingIdx = growGlowDaily.findIndex((g) => g.studentId === activeStudent.id && g.date === todayDateStr);
                          const updated = [...growGlowDaily];
                          
                          if (existingIdx >= 0) {
                            updated[existingIdx] = {
                              ...updated[existingIdx],
                              glow,
                              grow
                            };
                          } else {
                            updated.push({
                              studentId: activeStudent.id,
                              date: todayDateStr,
                              glow,
                              grow,
                              finalized: false
                            });
                          }
                          updateGrowGlowDaily(updated);
                          triggerToast("Grow & Glow draft saved!", "info");
                        };

                        return (
                          <div className="space-y-4">
                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                🌟 Glow Box (Something they did well today)
                              </label>
                              <textarea
                                className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 min-h-[80px]"
                                placeholder="e.g. Smiled at a peer, put away books, used verbal prompt card nicely..."
                                defaultValue={dayGG.glow}
                                onBlur={(e) => handleSaveGG(e.target.value, dayGG.grow)}
                              />
                            </div>

                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                                🌱 Grow Box (Specific focal area we are continuing to grow in)
                              </label>
                              <textarea
                                className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 min-h-[80px]"
                                placeholder="e.g. Managing frustrations during math, sitting on wobble stool during transitions..."
                                defaultValue={dayGG.grow}
                                onBlur={(e) => handleSaveGG(dayGG.glow, e.target.value)}
                              />
                            </div>

                            <div className="pt-4 border-t border-gray-100 space-y-4">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-3xs text-gray-400 font-mono">Date: {todayDateStr}</span>
                                  <span className="text-3xs text-gray-400">•</span>
                                  <span className={`text-2xs font-bold font-mono uppercase px-2 py-0.5 rounded-sm ${dayGG.finalized ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                                    {dayGG.finalized ? 'Finalized & Dispatched' : 'Draft'}
                                  </span>
                                </div>
                              </div>

                              {dayGG.finalized ? (
                                <div className="p-4 bg-emerald-50/40 border border-emerald-100 rounded-xl space-y-3 w-full">
                                  <div className="flex items-center gap-1.5 text-emerald-700">
                                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                                    <span className="font-sans font-bold text-xs">Summary Signed & Finalized</span>
                                  </div>
                                  {dayGG.teacherSignature ? (
                                    <div className="space-y-1.5">
                                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Teacher E-Signature</span>
                                      <div className="bg-white p-2 border border-slate-150 rounded-lg max-w-xs h-16 flex items-center justify-center">
                                        <img 
                                          src={dayGG.teacherSignature} 
                                          alt="Teacher Signature" 
                                          className="max-h-12 object-contain"
                                          referrerPolicy="no-referrer"
                                        />
                                      </div>
                                      <span className="block text-[10px] font-mono text-slate-500">
                                        Signed on: {dayGG.teacherSignedAt || dayGG.finalizedAt || 'Today'}
                                      </span>
                                    </div>
                                  ) : (
                                    <p className="text-3xs text-slate-500 italic">No teacher signature captured.</p>
                                  )}
                                </div>
                              ) : (
                                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4 w-full">
                                  <div className="pb-1 border-b border-slate-100 flex items-center justify-between">
                                    <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">Teacher Signature Required to Finalize</span>
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-amber-50 text-amber-700">Draft Mode</span>
                                  </div>

                                  {teacherSettings?.teacherSignatureImage ? (
                                    <div className="space-y-3">
                                      <div className="flex items-center gap-3">
                                        <div className="bg-white p-2 border border-slate-150 rounded-lg h-14 w-32 flex items-center justify-center shadow-3xs shrink-0">
                                          <img 
                                            src={teacherSettings.teacherSignatureImage} 
                                            alt="Saved Signature" 
                                            className="max-h-10 object-contain"
                                            referrerPolicy="no-referrer"
                                          />
                                        </div>
                                        <p className="font-sans text-[11px] text-slate-500 leading-normal">
                                          Your saved teacher signature is loaded. Click below to sign, timestamp, and finalize in one click.
                                        </p>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          handleFinalizeAndEmail(activeStudent.id, todayDateStr, teacherSettings.teacherSignatureImage);
                                          triggerToast("Summary signed and finalized successfully!", "success");
                                        }}
                                        className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-lg shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer animate-fade-in"
                                      >
                                        <CheckCircle className="w-4 h-4" /> Sign with Saved Signature & Finalize
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="space-y-3.5">
                                      <p className="font-sans text-[11px] text-slate-500 leading-normal">
                                        Draw your signature below to sign and finalize today's summary. You can also save this signature for one-click future signing.
                                      </p>
                                      
                                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                                        <SignatureCanvas
                                          onSave={(img) => {
                                            if (saveSignatureToSettings && teacherSettings) {
                                              updateTeacherSettings({
                                                ...teacherSettings,
                                                teacherSignatureImage: img
                                              });
                                            }
                                            handleFinalizeAndEmail(activeStudent.id, todayDateStr, img);
                                            triggerToast("Summary signed, finalized, and signature preferences updated!", "success");
                                          }}
                                          placeholderText="Draw your teacher signature here to sign & finalize..."
                                        />
                                      </div>

                                      <label className="flex items-center gap-2 select-none cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={saveSignatureToSettings}
                                          onChange={(e) => setSaveSignatureToSettings(e.target.checked)}
                                          className="rounded-sm border-slate-350 text-sky-500 focus:ring-sky-400 w-3.5 h-3.5 cursor-pointer"
                                        />
                                        <span className="text-[10px] font-sans text-slate-600 font-medium">
                                          Save signature to Settings for automatic single-click signing next time
                                        </span>
                                      </label>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* TAB WINDOW C: TIMER */}
                {activeTeacherTab === 'timer' && (
                  <BehaviorTimer
                    student={activeStudent}
                    timerLogs={timerLogs}
                    onAddTimerLog={handleAddTimerLog}
                    onDeleteTimerLog={handleDeleteTimerLog}
                  />
                )}

                {/* TAB WINDOW D: BREAK TRACKER */}
                {activeTeacherTab === 'breaks' && (
                  <BreaksTracker
                    student={activeStudent}
                    breakLogs={breakLogs}
                    onAddBreak={handleAddBreak}
                    onCompleteBreak={handleCompleteBreak}
                    onDeleteBreak={handleDeleteBreak}
                  />
                )}

                {/* TAB WINDOW E: ANALYTICS / CHARTS */}
                {activeTeacherTab === 'analytics' && (
                  <AnalyticsCharts
                    student={activeStudent}
                    logs={behaviorLogs}
                    growGlow={growGlowDaily}
                    breaks={breakLogs}
                    timers={timerLogs}
                    enabledGraphs={teacherSettings.enabledGraphs}
                  />
                )}

                {/* TAB WINDOW F: PDF PRINT AND EXPORT BUILDER */}
                {activeTeacherTab === 'reports' && (
                  <PrintReportBuilder
                    student={activeStudent}
                    logs={behaviorLogs}
                    growGlow={growGlowDaily}
                    breaks={breakLogs}
                    timers={timerLogs}
                    onTriggerEmailSimulation={handleFinalizeAndEmail}
                  />
                )}

                {/* TAB WINDOW F.2: HISTORICAL PDF ARCHIVE BY STUDENT */}
                {activeTeacherTab === 'pdf_archive' && (
                  <StudentPDFArchive
                    students={students}
                    behaviorLogs={behaviorLogs}
                    growGlowDaily={growGlowDaily}
                    breakLogs={breakLogs}
                    timerLogs={timerLogs}
                    emails={emails}
                    onTriggerEmailSimulation={handleFinalizeAndEmail}
                    schoolPrimaryColor={teacherSettings?.schoolPrimaryColor}
                  />
                )}

                {/* TAB WINDOW G: EMAIL SIMULATION CENTRAL LOG */}
                {activeTeacherTab === 'emails' && (
                  <div className="space-y-6">
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-3xs">
                      <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                        <div>
                          <h3 className="font-sans font-semibold text-slate-800 text-sm">Automated Guardian Notifications</h3>
                          <p className="font-sans text-xs text-gray-500">View real-time delivery confirmations and compiled summaries dispatched to parents</p>
                        </div>
                        <Mail className="w-5 h-5 text-slate-400" />
                      </div>

                      <div className="space-y-4 mt-4">
                        {emails.length === 0 ? (
                          <div className="text-center py-12 text-slate-400 italic font-sans text-xs">
                            No notifications sent yet today. When you click "Finalize Logs" or "Email PDF to Guardians", dispatched logs register here for auditing.
                          </div>
                        ) : (
                          emails.map((email) => (
                            <div key={email.id} className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1.5">
                                <div>
                                  <span className="font-bold text-slate-800 block">Subject: {email.subject}</span>
                                  <span className="text-slate-500 text-3xs font-mono mt-0.5 block">
                                    Recipient: {email.recipientName} ({email.recipientEmail})
                                  </span>
                                </div>
                                <span className="font-mono text-3xs text-slate-400 font-semibold self-start sm:self-center">
                                  {new Date(email.timestamp).toLocaleDateString()} {new Date(email.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              <div className="p-3 bg-white border border-slate-200/50 rounded-lg text-3xs font-mono text-slate-600 whitespace-pre-wrap max-h-[160px] overflow-y-auto">
                                {email.body}
                              </div>

                              <div className="flex items-center gap-1.5 text-2xs text-emerald-600 font-bold font-sans">
                                <CheckCircle className="w-4.5 h-4.5" /> PDF progress summary successfully compiled, encrypted, and emailed.
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB WINDOW G-2: INTERACTIVE CHAT CENTER */}
                {activeTeacherTab === 'chat' && (
                  <TeacherChatCenter
                    students={students}
                    chatMessages={chatMessages}
                    onSendMessage={handleSendChatMessage}
                    teacherName={teacherSettings.teacherName || 'Lead Teacher'}
                  />
                )}

                {/* TAB WINDOW G-3: PARENT CONTACT LOG */}
                {activeTeacherTab === 'contact_log' && activeStudent && (
                  <ParentContactLogView
                    student={activeStudent}
                    logs={parentContactLogs}
                    onAddLog={handleAddParentContactLog}
                    onDeleteLog={handleDeleteParentContactLog}
                  />
                )}

                {/* TAB WINDOW H: STUDENT PROFILE INDIVIDUAL EDITOR */}
                {activeTeacherTab === 'profile' && activeStudent && (
                  <StudentProfileEditor
                    key={activeStudent.id}
                    student={activeStudent}
                    onUpdateStudent={handleUpdateStudentProfile}
                    onApplyClasswideScoreRange={handleApplyClasswideScoreRange}
                    onDeleteStudent={handleDeleteStudent}
                    appUrl={teacherSettings?.appUrl}
                  />
                )}

                {/* TAB WINDOW I: GENERAL SETTINGS */}
                {activeTeacherTab === 'settings' && (
                  <div className="space-y-6 animate-fade-in">
                    {/* School Identity & Color Customization Panel */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-5">
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-3 border-b border-gray-100 gap-2">
                        <div>
                          <h3 className="font-sans font-bold text-slate-900 text-sm flex items-center gap-2">
                            🏫 School Profile & Color Branding
                          </h3>
                          <p className="font-sans text-3xs text-slate-400 uppercase tracking-widest font-semibold mt-0.5">Customize workspace colors & identity</p>
                        </div>
                        <span className="text-3xs font-mono font-bold bg-school-bg text-school-primary px-3 py-1 rounded-full border border-school-primary/10">
                          {teacherSettings?.schoolName || 'Successville Elementary'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left: School Name Input */}
                        <div className="space-y-2">
                          <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">
                            School / Organization Name
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              value={teacherSettings?.schoolName || ''}
                              onChange={(e) => {
                                if (teacherSettings) {
                                  updateTeacherSettings({
                                    ...teacherSettings,
                                    schoolName: e.target.value
                                  });
                                }
                              }}
                              className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-school-primary bg-slate-50/50 text-slate-800 font-semibold"
                              placeholder="e.g. Successville Elementary School"
                            />
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Enter your school name to personalize the teacher portal and parent dashboard.
                          </p>
                        </div>

                        {/* Right: Color Branding Pickers */}
                        <div className="space-y-3">
                          <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">
                            Custom Brand Color Selection
                          </label>
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={teacherSettings?.schoolPrimaryColor || '#0284c7'}
                                onChange={(e) => {
                                  if (teacherSettings) {
                                    updateTeacherSettings({
                                      ...teacherSettings,
                                      schoolPrimaryColor: e.target.value
                                    });
                                  }
                                }}
                                className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer overflow-hidden p-0 bg-transparent"
                              />
                              <div className="text-left">
                                <span className="block text-[10px] font-bold text-slate-700 leading-none">Primary</span>
                                <span className="text-[9px] text-slate-400 font-mono">{teacherSettings?.schoolPrimaryColor || '#0284c7'}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={teacherSettings?.schoolSecondaryColor || '#0f172a'}
                                onChange={(e) => {
                                  if (teacherSettings) {
                                    updateTeacherSettings({
                                      ...teacherSettings,
                                      schoolSecondaryColor: e.target.value
                                    });
                                  }
                                }}
                                className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer overflow-hidden p-0 bg-transparent"
                              />
                              <div className="text-left">
                                <span className="block text-[10px] font-bold text-slate-700 leading-none">Secondary</span>
                                <span className="text-[9px] text-slate-400 font-mono">{teacherSettings?.schoolSecondaryColor || '#0f172a'}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={teacherSettings?.schoolAccentColor || '#10b981'}
                                onChange={(e) => {
                                  if (teacherSettings) {
                                    updateTeacherSettings({
                                      ...teacherSettings,
                                      schoolAccentColor: e.target.value
                                    });
                                  }
                                }}
                                className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer overflow-hidden p-0 bg-transparent"
                              />
                              <div className="text-left">
                                <span className="block text-[10px] font-bold text-slate-700 leading-none">Accent</span>
                                <span className="text-[9px] text-slate-400 font-mono">{teacherSettings?.schoolAccentColor || '#10b981'}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Theme Presets Row */}
                      <div className="pt-2 border-t border-slate-100">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">School Color Presets</span>
                        <div className="flex flex-wrap gap-2.5">
                          {[
                            { name: '🎒 Classic Sky', primary: '#0284c7', secondary: '#0f172a', accent: '#10b981' },
                            { name: '🦁 Crimson & Gold', primary: '#b91c1c', secondary: '#451a03', accent: '#fbbf24' },
                            { name: '🐻 Royal & Gold', primary: '#1d4ed8', secondary: '#1e3a8a', accent: '#f59e0b' },
                            { name: '🌲 Forest & Slate', primary: '#065f46', secondary: '#1e293b', accent: '#10b981' },
                            { name: '🎓 Navy & Blue', primary: '#1e3a8a', secondary: '#0f172a', accent: '#3b82f6' },
                            { name: '🍇 Purple & Amber', primary: '#6b21a8', secondary: '#1e293b', accent: '#fbbf24' },
                          ].map((preset) => (
                            <button
                              key={preset.name}
                              type="button"
                              onClick={() => {
                                if (teacherSettings) {
                                  updateTeacherSettings({
                                    ...teacherSettings,
                                    schoolPrimaryColor: preset.primary,
                                    schoolSecondaryColor: preset.secondary,
                                    schoolAccentColor: preset.accent,
                                  });
                                }
                              }}
                              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-3xs font-semibold text-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <span className="flex gap-0.5">
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: preset.primary }} />
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: preset.secondary }} />
                              </span>
                              {preset.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                      <div className="pb-2 border-b border-gray-100">
                        <h3 className="font-sans font-semibold text-slate-800 text-sm">General Workspace Settings</h3>
                        <p className="font-sans text-xs text-gray-500">Turn tabs, custom metrics, and specific graph modules on/off</p>
                      </div>

                      {/* Parent Portal Base URL */}
                      <div className="space-y-2 pb-4 border-b border-slate-100">
                        <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">
                          Parent Portal / App URL
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. https://ais-pre-...run.app"
                            className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-800 font-medium text-slate-700 font-mono"
                            value={teacherSettings.appUrl || ''}
                            onChange={(e) => {
                              const updated = {
                                ...teacherSettings,
                                appUrl: e.target.value
                              };
                              updateTeacherSettings(updated);
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = {
                                ...teacherSettings,
                                appUrl: window.location.origin
                              };
                              updateTeacherSettings(updated);
                              triggerToast("Detected and applied current workspace URL!", "success");
                            }}
                            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                          >
                            Use Current Origin
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                          🌐 This URL will be embedded in dispatched notification emails and copyable invite templates so parents can instantly locate the login portal. If left blank, it defaults to the current runtime origin (<span className="font-mono">{window.location.origin}</span>).
                        </p>
                      </div>

                      {/* Notification preferences toggle */}
                      <div className="space-y-3 pb-4 border-b border-slate-100">
                        <label className="block text-3xs font-bold uppercase tracking-wider text-slate-500">
                          Notification Preferences
                        </label>
                        <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="flex items-start gap-2.5">
                            <span className={`p-2 rounded-lg ${notificationsEnabled ? 'bg-amber-50 text-amber-500' : 'bg-slate-100 text-slate-400'}`}>
                              {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                            </span>
                            <div className="text-left space-y-0.5">
                              <span className="block text-xs font-bold text-slate-700">Real-time Chime & Push Alerts</span>
                              <p className="text-[10px] text-slate-400 leading-normal max-w-sm">
                                Receive instant desktop audio signals and browser notification banners whenever a student's profile updates, new behavior logs are uploaded, or parents leave replies.
                              </p>
                            </div>
                          </div>
                          
                          <button
                            type="button"
                            onClick={toggleNotifications}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                              notificationsEnabled ? 'bg-slate-800' : 'bg-slate-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Enabled Tabs */}
                      <div className="space-y-3">
                        <span className="block text-3xs font-bold uppercase tracking-wider text-gray-400">Module Tab Config</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                          {Object.entries(teacherSettings.enabledTabs).map(([key, val]) => {
                            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                            return (
                              <button
                                key={key}
                                onClick={() => {
                                  const updated = {
                                    ...teacherSettings,
                                    enabledTabs: {
                                      ...teacherSettings.enabledTabs,
                                      [key]: !val
                                    }
                                  };
                                  updateTeacherSettings(updated);
                                }}
                                className="flex items-center justify-between text-xs p-2 hover:bg-white rounded-lg transition-colors text-left"
                              >
                                <span className="font-sans font-medium text-slate-700 capitalize">{label} Module</span>
                                <span className={`text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded-sm ${val ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                                  {val ? 'On' : 'Off'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Enabled Graphs */}
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <span className="block text-3xs font-bold uppercase tracking-wider text-gray-400">Charts & Visualization Config</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                          {Object.entries(teacherSettings.enabledGraphs).map(([key, val]) => {
                            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                            return (
                              <button
                                key={key}
                                onClick={() => {
                                  const updated = {
                                    ...teacherSettings,
                                    enabledGraphs: {
                                      ...teacherSettings.enabledGraphs,
                                      [key]: !val
                                    }
                                  };
                                  updateTeacherSettings(updated);
                                }}
                                className="flex items-center justify-between text-xs p-2 hover:bg-white rounded-lg transition-colors text-left"
                              >
                                <span className="font-sans font-medium text-slate-700 capitalize">{label} Chart</span>
                                <span className={`text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded-sm ${val ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                                  {val ? 'On' : 'Off'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Class-wide Scoring Customization */}
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <span className="block text-3xs font-bold uppercase tracking-wider text-gray-400">Class-wide Scoring Config</span>
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                          <p className="font-sans text-[11px] text-slate-500 leading-normal">
                            Configure a default rating scale and description labels for all students in the classroom roster simultaneously.
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Minimum Rating Value
                              </label>
                              <input
                                type="number"
                                className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-mono"
                                value={classMinScore}
                                onChange={(e) => setClassMinScore(Number(e.target.value))}
                              />
                            </div>
                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Maximum Rating Value
                              </label>
                              <input
                                type="number"
                                className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-mono"
                                value={classMaxScore}
                                onChange={(e) => setClassMaxScore(Number(e.target.value))}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Description for Minimum Rating
                              </label>
                              <input
                                type="text"
                                className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                value={classMinLabel}
                                onChange={(e) => setClassMinLabel(e.target.value)}
                                placeholder="e.g. Really Struggled"
                              />
                            </div>
                            <div>
                              <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                Description for Maximum Rating
                              </label>
                              <input
                                type="text"
                                className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                value={classMaxLabel}
                                onChange={(e) => setClassMaxLabel(e.target.value)}
                                placeholder="e.g. Fantastic"
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyClasswideScoreRange(classMinScore, classMaxScore, classMinLabel, classMaxLabel)}
                            className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-bold rounded-lg shadow-3xs transition-colors cursor-pointer"
                          >
                            Apply Scoring Range Class-wide to Roster
                          </button>
                        </div>
                      </div>

                      {/* Co-Teachers & Classroom Sharing Config */}
                      <div className="space-y-3 pt-4 border-t border-slate-100">
                        <span className="block text-3xs font-bold uppercase tracking-wider text-gray-400">Co-Teachers & Classroom Sharing Config</span>
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                          {!firebaseUser || !teacherSettings ? (
                            <div className="text-center py-4 px-2">
                              <p className="font-sans text-xs text-slate-500 mb-2">
                                Please sign in or register a cloud classroom workspace to add co-teachers and share student rosters.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-200">
                                <div>
                                  <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                    Your Name (Lead Teacher)
                                  </label>
                                  <input
                                    type="text"
                                    className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                    value={teacherSettings.teacherName || ''}
                                    onChange={(e) => {
                                      updateTeacherSettings({
                                        ...teacherSettings,
                                        teacherName: e.target.value
                                      });
                                    }}
                                    placeholder="e.g. Mrs. Stephenson"
                                  />
                                </div>
                                <div>
                                  <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                                    Your Email
                                  </label>
                                  <input
                                    type="email"
                                    className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                    value={teacherSettings.teacherEmail || ''}
                                    onChange={(e) => {
                                      updateTeacherSettings({
                                        ...teacherSettings,
                                        teacherEmail: e.target.value
                                      });
                                    }}
                                    placeholder="e.g. teacher@school.edu"
                                  />
                                </div>
                              </div>

                              <div>
                                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-2">Registered Co-Teachers</span>
                                {(!teacherSettings.coTeachers || teacherSettings.coTeachers.length === 0) ? (
                                  <p className="text-2xs text-slate-400 italic">No co-teachers registered yet. Add one below to share this workspace.</p>
                                ) : (
                                  <div className="space-y-2">
                                    {teacherSettings.coTeachers.map((ct) => (
                                      <div key={ct.email} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200">
                                        <div>
                                          <span className="block text-xs font-semibold text-slate-700">{ct.name}</span>
                                          <span className="block text-3xs font-mono text-slate-400">{ct.email}</span>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updatedCoTeachers = (teacherSettings.coTeachers || []).filter(c => c.email !== ct.email);
                                            const updatedCoTeacherEmails = (teacherSettings.coTeachersEmails || []).filter(email => email !== ct.email);
                                            updateTeacherSettings({
                                              ...teacherSettings,
                                              coTeachers: updatedCoTeachers,
                                              coTeachersEmails: updatedCoTeacherEmails
                                            });
                                            triggerToast(`Removed co-teacher ${ct.name}.`, 'info');
                                          }}
                                          className="text-3xs font-bold text-rose-500 hover:text-rose-700 hover:underline cursor-pointer"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="pt-2 border-t border-slate-200 space-y-3">
                                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">Register New Co-Teacher</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-4xs font-bold uppercase tracking-wider text-gray-400 mb-1">Co-Teacher Name</label>
                                    <input
                                      type="text"
                                      className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                      value={coTeacherNameInput}
                                      onChange={(e) => setCoTeacherNameInput(e.target.value)}
                                      placeholder="e.g. Mr. Davis"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-4xs font-bold uppercase tracking-wider text-gray-400 mb-1">Co-Teacher Email</label>
                                    <input
                                      type="email"
                                      className="w-full text-xs px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500"
                                      value={coTeacherEmailInput}
                                      onChange={(e) => setCoTeacherEmailInput(e.target.value)}
                                      placeholder="e.g. co-teacher@school.edu"
                                    />
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const email = coTeacherEmailInput.trim().toLowerCase();
                                    const name = coTeacherNameInput.trim();
                                    if (!email || !name) {
                                      triggerToast('Please provide both name and email.', 'info');
                                      return;
                                    }
                                    const currentCoTeachers = teacherSettings.coTeachers || [];
                                    const currentCoEmails = teacherSettings.coTeachersEmails || [];

                                    if (currentCoEmails.includes(email)) {
                                      triggerToast('Co-teacher with this email already registered.', 'info');
                                      return;
                                    }

                                    const newCo = { name, email, role: 'co-teacher' };
                                    const updatedCo = [...currentCoTeachers, newCo];
                                    const updatedCoEmails = [...currentCoEmails, email];

                                    updateTeacherSettings({
                                      ...teacherSettings,
                                      coTeachers: updatedCo,
                                      coTeachersEmails: updatedCoEmails
                                    });

                                    setCoTeacherEmailInput('');
                                    setCoTeacherNameInput('');
                                    triggerToast(`Co-teacher ${name} registered successfully!`, 'success');
                                  }}
                                  className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-bold rounded-lg shadow-3xs transition-colors cursor-pointer"
                                >
                                  Add Co-Teacher & Share Classroom
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CARD 2: PARENT PORTAL CUSTOMIZATION */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                      <div className="pb-2 border-b border-gray-100">
                        <h3 className="font-sans font-semibold text-slate-800 text-sm">Parent Portal Visibility Settings</h3>
                        <p className="font-sans text-xs text-gray-500">Configure which sections are visible to parents/guardians when they access their student portal.</p>
                      </div>

                      <div className="space-y-2.5">
                        {(() => {
                          const vis = teacherSettings.parentPortalVisibility || {
                            scores: true,
                            growGlow: true,
                            supportPlan: true,
                            progressTracks: true,
                            pdfArchive: true
                          };

                          const sections = [
                            { key: 'scores' as const, label: 'Daily Ratings & Goal Chart', desc: 'Shows the student’s daily rating score and historical trend graphs.' },
                            { key: 'growGlow' as const, label: 'Grow & Glow Daily Highlights', desc: 'Shows the specific "Glow" highlights and "Grow" support opportunities for the day.' },
                            { key: 'supportPlan' as const, label: 'Active School Support Plan', desc: 'Shows the student’s specific accommodations, goals, triggers, and behaviors of concern.' },
                            { key: 'progressTracks' as const, label: 'Tracks Towards Progress', desc: 'Shows the interactive progress board with level progression, themes, and current streak.' },
                            { key: 'pdfArchive' as const, label: 'PDF Archive & E-Signature History', desc: 'Shows all archived PDF summaries and allow parents to review and download them.' }
                          ];

                          return sections.map(({ key, label, desc }) => {
                            const isEnabled = vis[key] !== false;
                            return (
                              <div key={key} className="flex items-start justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl gap-4">
                                <div className="space-y-0.5">
                                  <span className="block text-xs font-semibold text-slate-700">{label}</span>
                                  <span className="block text-[10px] text-slate-500">{desc}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedVis = {
                                      ...vis,
                                      [key]: !isEnabled
                                    };
                                    updateTeacherSettings({
                                      ...teacherSettings,
                                      parentPortalVisibility: updatedVis
                                    });
                                    triggerToast(`${label} is now ${!isEnabled ? 'visible to' : 'hidden from'} parents.`, 'info');
                                  }}
                                  className={`px-3 py-1 text-[10px] font-bold font-mono uppercase rounded-md shrink-0 cursor-pointer transition-all ${
                                    isEnabled 
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                      : 'bg-slate-200 text-slate-600 border border-slate-300'
                                  }`}
                                >
                                  {isEnabled ? 'Visible' : 'Hidden'}
                                </button>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* CARD 3: TEACHER AUTO-SIGNATURE SETUP */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs space-y-4">
                      <div className="pb-2 border-b border-gray-100 flex items-center gap-2">
                        <h3 className="font-sans font-semibold text-slate-800 text-sm">Teacher Auto-Signature Setup</h3>
                        <span className="px-1.5 py-0.5 bg-sky-50 text-sky-600 text-[9px] font-bold uppercase rounded font-mono">One-Click Signing</span>
                      </div>
                      <p className="font-sans text-xs text-slate-500 leading-normal">
                        Draw your digital signature below. Once saved, you can automatically sign and timestamp each student's daily progress summary with a single click during finalization.
                      </p>

                      {teacherSettings.teacherSignatureImage ? (
                        <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <span className="block text-4xs font-bold uppercase tracking-wider text-slate-400">Your Saved Signature</span>
                          <div className="bg-white p-3 rounded-lg border border-slate-200 max-w-xs flex items-center justify-center h-24">
                            <img 
                              src={teacherSettings.teacherSignatureImage} 
                              alt="Teacher Saved Signature" 
                              className="max-h-20 object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              updateTeacherSettings({
                                ...teacherSettings,
                                teacherSignatureImage: undefined
                              });
                              triggerToast("Saved signature removed. You can draw a new one now.", "info");
                            }}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold rounded-lg border border-rose-200 transition-colors cursor-pointer"
                          >
                            Delete Saved Signature
                          </button>
                        </div>
                      ) : (
                        <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                          <SignatureCanvas
                            onSave={(img) => {
                              updateTeacherSettings({
                                ...teacherSettings,
                                teacherSignatureImage: img
                              });
                              triggerToast("Teacher digital signature saved! You can now sign daily summaries with a single click.", "success");
                            }}
                            placeholderText="Draw your teacher signature inside this box..."
                          />
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            </motion.div>
          )}

          {/* VIEW B: SECURE PARENT PORTAL LOGIN GATE */}
          {currentView === 'parent_login' && (
            <motion.div
              key="parent_login"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-md mx-auto my-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-xl space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="p-3 bg-emerald-500 rounded-2xl text-white inline-block shadow-md">
                  <Lock className="w-6 h-6 animate-pulse" />
                </div>
                <h2 className="font-sans font-bold text-slate-900 text-lg">Secure Parent Portal</h2>
                <p className="font-sans text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  Enter your child's security verification key to load their individualized daily metrics.
                </p>
              </div>

              <form onSubmit={handleParentLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Security Access Code
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full text-center text-sm px-4 py-3 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono font-bold uppercase tracking-wider"
                    placeholder="e.g. JIMMY77"
                    value={parentLoginCode}
                    onChange={(e) => setParentLoginCode(e.target.value)}
                  />
                  {parentLoginError && (
                    <p className="text-2xs text-rose-500 font-sans mt-2 text-center leading-relaxed font-semibold">
                      {parentLoginError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-sans text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Verify Code & Enter Portal
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 text-center">
                <span className="text-3xs text-gray-400 font-mono">
                  Access restricted to approved special education roster members. Contact the IEP administrator for keys.
                </span>
              </div>
            </motion.div>
          )}

          {/* VIEW C: PARENT PORTAL */}
          {currentView === 'parent_portal' && parentStudentId && (
            <motion.div
              key="parent_portal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ParentPortalView
                student={students.find((s) => s.id === parentStudentId) || students[0]}
                logs={behaviorLogs}
                growGlow={growGlowDaily}
                onAddParentReply={handleAddParentReply}
                onSignGrowGlow={handleSignGrowGlow}
                onLogout={() => {
                  setCurrentView('teacher');
                  setParentStudentId(null);
                  setParentLoginCode('');
                  setParentTeacherSettings(null);
                }}
                teacherSettings={parentTeacherSettings || teacherSettings}
                chatMessages={chatMessages}
                onSendMessage={handleSendChatMessage}
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={toggleNotifications}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* RATING FORM POPUP MODAL DIALOG */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden border border-slate-100"
            >
              <form onSubmit={handleAddLogSubmit}>
                {/* Modal Header */}
                <div className="bg-sky-500 text-white px-6 py-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-sans font-bold text-sm">Log Behavior Rating: {activeStudent.name}</h3>
                    <span className="text-[10px] text-sky-100 block mt-0.5">Scale: {activeStudent.scoreRange.min}-{activeStudent.scoreRange.max} ({activeStudent.scoreRange.minLabel} to {activeStudent.scoreRange.maxLabel})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLogModal(false)}
                    className="text-white hover:text-sky-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 space-y-4 max-h-[460px] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        required
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                        value={logFormDate}
                        onChange={(e) => setLogFormDate(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Time Block
                      </label>
                      <input
                        type="time"
                        required
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                        value={logFormTime}
                        onChange={(e) => setLogFormTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Class Activity block
                      </label>
                      <select
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden bg-white text-slate-700"
                        value={logFormActivity}
                        onChange={(e) => setLogFormActivity(e.target.value)}
                      >
                        {activeStudent.schedule.map((item) => (
                          <option key={item.id} value={item.activity}>
                            {item.time} - {item.activity}
                          </option>
                        ))}
                        <option value="General Work">General Workspace</option>
                        <option value="Transition Period">Transition Period</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Physical Setting / Location
                      </label>
                      <select
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden bg-white text-slate-700"
                        value={logFormSetting}
                        onChange={(e) => setLogFormSetting(e.target.value)}
                      >
                        <option value="Classroom">Classroom</option>
                        <option value="Playground">Playground / Recess</option>
                        <option value="Cafeteria">Cafeteria / Lunchroom</option>
                        <option value="Hallway">Transitions / Hallway</option>
                        <option value="Therapy Room">Sensory / Therapy Room</option>
                        <option value="Gym">Gymnasium / PE</option>
                        <option value="Bus">School Bus</option>
                        <option value="Library">Library</option>
                      </select>
                    </div>
                  </div>

                  {/* Rating Selector */}
                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-2 flex justify-between">
                      <span>Daily Behavior Rating Score</span>
                      <span className="font-bold text-sky-600 font-mono">Selected: {logFormScore}</span>
                    </label>
                    <div className="flex gap-2">
                      {Array.from({ length: activeStudent.scoreRange.max - activeStudent.scoreRange.min + 1 }).map((_, i) => {
                        const scoreVal = activeStudent.scoreRange.min + i;
                        const isSelected = logFormScore === scoreVal;
                        return (
                          <button
                            key={scoreVal}
                            type="button"
                            onClick={() => setLogFormScore(scoreVal)}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-bold font-mono transition-all border ${
                              isSelected
                                ? 'bg-sky-500 border-sky-500 text-white shadow-md'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {scoreVal}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-sans">
                      <span> Struggled ({activeStudent.scoreRange.minLabel})</span>
                      <span>Fantastic ({activeStudent.scoreRange.maxLabel})</span>
                    </div>
                  </div>

                  {/* Comment & Emoji Tray */}
                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Observations & Comments
                    </label>
                    <textarea
                      className="w-full text-xs px-3.5 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 min-h-[70px]"
                      placeholder="Explain how the student did, details on behavior triggers, comments..."
                      value={logFormComment}
                      onChange={(e) => setLogFormComment(e.target.value)}
                    />
                    
                    {/* Visual Emoji Tray */}
                    <div className="flex flex-wrap gap-1.5 mt-1.5 items-center bg-slate-50 p-2 border border-slate-150 rounded-lg">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1.5 font-sans">Quick Emojis:</span>
                      {['😊', '🌟', '👍', '😐', '😔', '😢', '😠', '🧸', '⚠️', '👏', '🎨'].map(e => (
                        <button
                          key={e}
                          type="button"
                          onClick={() => handleQuickEmojiInsert(e)}
                          className="text-sm hover:scale-125 transition-transform"
                        >
                          {e}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Optional prior triggers checklist */}
                  {teacherSettings.enabledTabs.triggers && activeStudent.triggers.length > 0 && (
                    <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">⚡ Prior Antecedent Triggers Occurred (Select all)</span>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[100px] overflow-y-auto pt-1">
                        {activeStudent.triggers.map((t) => {
                          const isChecked = logFormTriggers.includes(t);
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                if (isChecked) {
                                  setLogFormTriggers(logFormTriggers.filter(x => x !== t));
                                } else {
                                  setLogFormTriggers([...logFormTriggers, t]);
                                }
                              }}
                              className={`text-[10px] p-1.5 rounded-md border text-left flex items-center justify-between font-sans ${
                                isChecked ? 'bg-amber-100/50 border-amber-300 text-amber-800' : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <span className="truncate pr-1">{t}</span>
                              {isChecked && <span className="font-bold text-amber-600">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Optional behaviors of concern checklist */}
                  {teacherSettings.enabledTabs.behaviorsOfConcern && activeStudent.behaviorsOfConcern.length > 0 && (
                    <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">⚠️ Target Behaviors of Concern (Select all)</span>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[100px] overflow-y-auto pt-1">
                        {activeStudent.behaviorsOfConcern.map((c) => {
                          const isChecked = logFormConcerns.includes(c);
                          return (
                            <button
                              key={c}
                              type="button"
                              onClick={() => {
                                if (isChecked) {
                                  setLogFormConcerns(logFormConcerns.filter(x => x !== c));
                                } else {
                                  setLogFormConcerns([...logFormConcerns, c]);
                                }
                              }}
                              className={`text-[10px] p-1.5 rounded-md border text-left flex items-center justify-between font-sans ${
                                isChecked ? 'bg-rose-100/50 border-rose-300 text-rose-800' : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              <span className="truncate pr-1">{c}</span>
                              {isChecked && <span className="font-bold text-rose-600">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowLogModal(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Save Rating
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CLOUD AUTHENTICATION MODAL */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (!authLoading) setShowAuthModal(false); }}
              className="absolute inset-0 bg-slate-900/45 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden border border-slate-100 z-10"
            >
              <form onSubmit={handleAuthSubmit}>
                {/* Header Banner */}
                <div className="bg-slate-900 text-white px-6 py-5 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-sky-400 shrink-0" />
                    <div>
                      <h3 className="font-sans font-bold text-sm">Classroom Cloud Sync</h3>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Secure Google Firestore storage</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => setShowAuthModal(false)}
                    className="text-slate-400 hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Tab Selector */}
                <div className="flex border-b border-slate-100 bg-slate-50 p-1.5 gap-1">
                  <button
                    type="button"
                    onClick={() => { setAuthIsSignUp(false); setAuthError(''); }}
                    className={`flex-1 py-2 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      !authIsSignUp ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthIsSignUp(true); setAuthError(''); }}
                    className={`flex-1 py-2 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      authIsSignUp ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Register Account
                  </button>
                </div>

                {/* Form Fields */}
                <div className="p-6 space-y-4">
                  {authIsSignUp && (
                    <div className="bg-sky-50/50 border border-sky-100 p-3 rounded-xl text-left">
                      <p className="font-sans text-[10px] text-sky-700 leading-relaxed font-semibold">
                        🌟 Initializing account creates a real cloud-native sandbox database. All behavioral scores, breaks, timer logs, and emails will sync in real time.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Classroom Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. teacher@school.edu"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-800 font-medium text-slate-700"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Password (6+ characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-800 font-mono"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                    />
                  </div>

                  {authError && (
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl">
                      <p className="text-2xs text-rose-600 font-sans leading-relaxed text-center font-semibold">
                        ⚠️ {authError}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end border-t border-slate-100">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => setShowAuthModal(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {authLoading && <RefreshCw className="w-3 h-3 animate-spin" />}
                    {authIsSignUp ? 'Create Cloud Sandbox' : 'Connect Private Workspace'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD STUDENT PROFILE MODAL */}
      <AnimatePresence>
        {showAddStudentModal && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddStudentModal(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden border border-slate-100 z-10"
            >
              <form onSubmit={handleCreateStudentSubmit}>
                {/* Header Banner */}
                <div className="bg-sky-500 text-white px-6 py-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-sans font-bold text-sm">Create Student Profile</h3>
                    <span className="text-[10px] text-sky-100 block mt-0.5">Configure individual schedules & secure parent portal keys</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="text-white hover:text-sky-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form Fields */}
                <div className="p-6 space-y-4 max-h-[60vh] sm:max-h-[70vh] overflow-y-auto scrollbar-thin">
                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jimmy Smith"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-semibold text-slate-700"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Parent #1 / Guardian Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Smith"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-semibold text-slate-700"
                      value={newStudentParentName}
                      onChange={(e) => setNewStudentParentName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Parent #1 Contact Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. sarah.smith@example.com"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-semibold text-slate-700"
                      value={newStudentParentEmail}
                      onChange={(e) => setNewStudentParentEmail(e.target.value)}
                    />
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <label className="block text-3xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
                      Second Parent / Guardian Full Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. John Smith"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 text-slate-700"
                      value={newStudentParentName2}
                      onChange={(e) => setNewStudentParentName2(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
                      Second Parent Contact Email (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. john.smith@example.com"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 text-slate-700"
                      value={newStudentParentEmail2}
                      onChange={(e) => setNewStudentParentEmail2(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1 flex justify-between">
                      <span>Parent Portal Code (Leave blank to auto-generate)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. JIMMY77"
                      className="w-full text-xs px-3.5 py-2.5 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-mono font-bold uppercase tracking-wider"
                      value={newStudentParentCode}
                      onChange={(e) => setNewStudentParentCode(e.target.value)}
                    />
                    <p className="text-[10px] text-slate-400 mt-1 font-sans leading-relaxed">
                      🔒 Guarded Code Privacy: Parents enter this exact code to view ONLY their own child's schedule, comments, and metrics. Other students are fully concealed.
                    </p>
                  </div>

                  <div className="pt-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newStudentIsCoCaseload}
                        onChange={(e) => setNewStudentIsCoCaseload(e.target.checked)}
                        className="rounded border-slate-300 text-sky-500 focus:ring-sky-500 h-4 w-4"
                      />
                      <span>Assign to My Co-Caseload (Co-Teacher Student)</span>
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1 font-sans pl-6 leading-relaxed">
                      When checked, this student will be grouped under "My Co-Caseload" on your dashboard rather than your primary caseload.
                    </p>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="bg-slate-50 px-6 py-4 flex gap-3 justify-end border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Create Profile & Seed Schedule
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* IEP Daily Alert Pop-up Modal Overlay */}
      {activeStudent && activeStudent.iepConferenceDueDate && activeTeacherTab !== 'home' && activeTeacherTab !== 'settings' && (() => {
        const days = getDaysUntilIep(activeStudent.iepConferenceDueDate);
        if (days !== null && days <= 10 && !dismissedIepAlerts[activeStudent.id]) {
          const isOverdue = days < 0;
          const isToday = days === 0;
          
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in" id="iep-profile-popup">
              <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-red-100 text-center space-y-4 animate-scale-in">
                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center mx-auto text-xl animate-bounce">
                  ⏰
                </div>
                <div className="space-y-1">
                  <h4 className="font-sans font-bold text-slate-900 text-sm">IEP Conference Compliance Alert</h4>
                  <p className="font-sans text-xs text-slate-500">
                    An IEP Conference is scheduled soon for <span className="font-bold text-slate-800">{activeStudent.name}</span>.
                  </p>
                </div>
                
                <div className="p-4 rounded-2xl bg-red-50/50 border border-red-100 flex flex-col items-center justify-center space-y-1">
                  <span className="text-3xs font-bold uppercase tracking-wider text-red-800">Compliance Status</span>
                  <span className={`text-sm font-bold ${isOverdue ? 'text-red-600' : 'text-slate-800'}`}>
                    {isOverdue 
                      ? `OVERDUE by ${Math.abs(days)} day(s)` 
                      : isToday 
                        ? 'DUE TODAY!' 
                        : `Due in ${days} day(s)`}
                  </span>
                  <span className="text-3xs text-slate-400 font-semibold font-mono">Conference Date: {activeStudent.iepConferenceDueDate}</span>
                </div>

                <p className="text-[10px] text-slate-400 italic font-sans leading-relaxed">
                  This safety reminder will pop up daily on active profile load to prevent scheduling compliance exceptions.
                </p>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTeacherTab('contact_log');
                      setDismissedIepAlerts(prev => ({ ...prev, [activeStudent.id]: true }));
                    }}
                    className="flex-1 py-2.5 bg-school-primary text-white text-2xs font-bold rounded-xl hover:bg-school-primary-hover shadow-xs transition-all cursor-pointer"
                  >
                    Log Parent Contact
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedIepAlerts(prev => ({ ...prev, [activeStudent.id]: true }))}
                    className="flex-1 py-2.5 bg-slate-100 text-slate-600 text-2xs font-bold rounded-xl hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    Dismiss Alert
                  </button>
                </div>
              </div>
            </div>
          );
        }
        return null;
      })()}

    </div>
  );
}
