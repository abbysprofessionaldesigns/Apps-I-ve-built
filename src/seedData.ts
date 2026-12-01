import { Student, BehaviorLog, GrowGlowDaily, BreakLog, TimerLog, TeacherSettings, ChatMessage } from './types';

export const initialStudents: Student[] = [
  {
    id: 'student-1',
    name: 'Jimmy Vance',
    parentCode: 'JIMMY77',
    parentName: 'Sarah Vance',
    parentEmail: 'sarah.vance@example.com',
    schedule: [
      { id: 'sch-1', time: '09:00 AM', activity: 'Morning Circle' },
      { id: 'sch-2', time: '09:30 AM', activity: 'Reading Intervention' },
      { id: 'sch-3', time: '10:15 AM', activity: 'Math Workshop' },
      { id: 'sch-4', time: '11:00 AM', activity: 'Recess & Playground' },
      { id: 'sch-5', time: '11:30 AM', activity: 'Speech Therapy' },
      { id: 'sch-6', time: '12:00 PM', activity: 'Lunch & Social Time' },
      { id: 'sch-7', time: '01:00 PM', activity: 'Social Skills Group' },
      { id: 'sch-8', time: '01:45 PM', activity: 'Science Lab' }
    ],
    goals: [
      'Use words or a break card instead of yelling when frustrated',
      'Keep hands and body to self during transitions',
      'Complete 10 minutes of independent math tasks with max 1 prompt'
    ],
    accommodations: [
      'Visual schedule on desk',
      'Frequent sensory breaks (heavy work/swing)',
      'Noise-cancelling headphones during independent reading',
      'Token board with 5-star reinforcement'
    ],
    triggers: [
      'Transitioning from preferred activity',
      'Clean up time',
      'Unexpected schedule change',
      'Loud sensory environment',
      'Task with high writing demand'
    ],
    behaviorsOfConcern: [
      'Yelling/Vocal outbursts',
      'Elopement from classroom',
      'Refusal to follow directions',
      'Physical resistance'
    ],
    scoreRange: {
      min: 1,
      max: 5,
      minLabel: 'Really Struggled',
      maxLabel: 'Fantastic'
    }
  },
  {
    id: 'student-2',
    name: 'Lily Chen',
    parentCode: 'LILY88',
    parentName: 'Michael Chen',
    parentEmail: 'm.chen@example.com',
    schedule: [
      { id: 'sch-11', time: '09:00 AM', activity: 'Morning Circle' },
      { id: 'sch-12', time: '09:30 AM', activity: 'Occupational Therapy' },
      { id: 'sch-13', time: '10:15 AM', activity: 'Writer\'s Workshop' },
      { id: 'sch-14', time: '11:00 AM', activity: 'Recess' },
      { id: 'sch-15', time: '11:30 AM', activity: 'Math Specialist' },
      { id: 'sch-16', time: '12:00 PM', activity: 'Lunch' },
      { id: 'sch-17', time: '01:00 PM', activity: 'Reading Centers' },
      { id: 'sch-18', time: '01:45 PM', activity: 'Sensory Integration' }
    ],
    goals: [
      'Remain in designated work area during desk tasks for 15 minutes',
      'Use deep breathing when feeling sensory overload',
      'Initiate a conversational exchange with a peer during lunch'
    ],
    accommodations: [
      'Wobble stool for seating',
      'Fidget tool in hand during listening circles',
      'Graphic organizer for writing prompts',
      'Weighted lap pad during independent work'
    ],
    triggers: [
      'Sensory overload (loud sudden noises)',
      'Writing tasks with high fine-motor demand',
      'Direct physical correction',
      'Unstructured transitions'
    ],
    behaviorsOfConcern: [
      'Sensory-seeking vocalizations',
      'Task avoidance/head on desk',
      'Screaming/Crying'
    ],
    scoreRange: {
      min: 1,
      max: 5,
      minLabel: 'Struggled Today',
      maxLabel: 'Excellent Day'
    },
    isCoCaseload: true
  }
];

export const initialBehaviorLogs: BehaviorLog[] = [
  // Jimmy's Logs - July 10 (Previous Day)
  {
    id: 'log-1',
    studentId: 'student-1',
    date: '2026-07-10',
    time: '09:15',
    score: 4,
    activity: 'Morning Circle',
    setting: 'Classroom',
    comment: 'Participated well in greeting, sat on carpet nicely.',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783700100000
  },
  {
    id: 'log-2',
    studentId: 'student-1',
    date: '2026-07-10',
    time: '09:45',
    score: 2,
    activity: 'Reading Intervention',
    setting: 'Classroom',
    comment: 'Yelled when asked to switch reading folders, took 5 minutes to calm down.',
    triggers: ['Transitioning from preferred activity', 'Task with high writing demand'],
    behaviorsOfConcern: ['Yelling/Vocal outbursts', 'Refusal to follow directions'],
    parentReplies: [
      { id: 'reply-1', author: 'Sarah Vance', text: 'We practiced this transition at home this weekend too! Glad he settled down.', timestamp: 1783704000000 }
    ],
    timestamp: 1783701900000
  },
  {
    id: 'log-3',
    studentId: 'student-1',
    date: '2026-07-10',
    time: '10:30',
    score: 5,
    activity: 'Math Workshop',
    setting: 'Classroom',
    comment: 'Focused on his math sheet for a full 12 minutes! Super proud.',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783704600000
  },
  {
    id: 'log-4',
    studentId: 'student-1',
    date: '2026-07-10',
    time: '11:15',
    score: 4,
    activity: 'Recess & Playground',
    setting: 'Playground',
    comment: 'Shared the soccer ball with Tyler nicely. Mild verbal argument at cleanup but self-regulated.',
    triggers: ['Clean up time'],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783707300000
  },

  // Jimmy's Logs - July 11 (Yesterday)
  {
    id: 'log-5',
    studentId: 'student-1',
    date: '2026-07-11',
    time: '09:05',
    score: 5,
    activity: 'Morning Circle',
    setting: 'Classroom',
    comment: 'Shared about his weekend during sharing circle! Great peer interactions.',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783786500000
  },
  {
    id: 'log-6',
    studentId: 'student-1',
    date: '2026-07-11',
    time: '09:40',
    score: 4,
    activity: 'Reading Intervention',
    setting: 'Classroom',
    comment: 'Excellent reading focus. Only a tiny groan at cleanup, no yelling!',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783788600000
  },
  {
    id: 'log-7',
    studentId: 'student-1',
    date: '2026-07-11',
    time: '10:25',
    score: 1,
    activity: 'Math Workshop',
    setting: 'Classroom',
    comment: 'He threw his pencil and cussed me out when reading instructions. Ran out the door into the sensory hallway.',
    triggers: ['Clean up time', 'Task with high writing demand'],
    behaviorsOfConcern: ['Yelling/Vocal outbursts', 'Elopement from classroom', 'Refusal to follow directions'],
    parentReplies: [
      { id: 'reply-2', author: 'Sarah Vance', text: 'Oh dear, math has been really triggering lately. We\'ll chat with him tonight.', timestamp: 1783791600000 }
    ],
    timestamp: 1783791300000
  },
  {
    id: 'log-8',
    studentId: 'student-1',
    date: '2026-07-11',
    time: '11:40',
    score: 5,
    activity: 'Speech Therapy',
    setting: 'Speech Room',
    comment: 'Worked wonderfully in speech. Used his communication board smoothly.',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783795800000
  },
  {
    id: 'log-9',
    studentId: 'student-1',
    date: '2026-07-11',
    time: '12:15',
    score: 3,
    activity: 'Lunch & Social Time',
    setting: 'Cafeteria',
    comment: 'Struggled with the loud noise in the cafeteria, ate half of his lunch in the low-sensory area.',
    triggers: ['Loud sensory environment'],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783797900000
  },

  // Jimmy's Logs - July 12 (Today)
  {
    id: 'log-10',
    studentId: 'student-1',
    date: '2026-07-12',
    time: '09:05',
    score: 4,
    activity: 'Morning Circle',
    setting: 'Classroom',
    comment: 'Greeted his peers and sat nicely. Smiled at his friend. 😊',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783872900000
  },
  {
    id: 'log-11',
    studentId: 'student-1',
    date: '2026-07-12',
    time: '09:35',
    score: 5,
    activity: 'Reading Intervention',
    setting: 'Classroom',
    comment: 'Super work! Handled reading tasks smoothly and put books away nicely when requested.',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783874700000
  },
  {
    id: 'log-12',
    studentId: 'student-1',
    date: '2026-07-12',
    time: '10:20',
    score: 2,
    activity: 'Math Workshop',
    setting: 'Classroom',
    comment: 'Yelled and swiped his sheet off the desk during math transition. Refused reading prompts for 8 mins.',
    triggers: ['Transitioning from preferred activity', 'Task with high writing demand'],
    behaviorsOfConcern: ['Yelling/Vocal outbursts', 'Refusal to follow directions'],
    parentReplies: [],
    timestamp: 1783877400000
  },

  // Lily's Logs - July 12 (Today)
  {
    id: 'log-13',
    studentId: 'student-2',
    date: '2026-07-12',
    time: '09:10',
    score: 5,
    activity: 'Morning Circle',
    setting: 'Classroom',
    comment: 'Lily was very calm and giggled with a friend. Sitting on wobble stool helped a lot!',
    triggers: [],
    behaviorsOfConcern: [],
    parentReplies: [],
    timestamp: 1783873200000
  },
  {
    id: 'log-14',
    studentId: 'student-2',
    date: '2026-07-12',
    time: '09:40',
    score: 3,
    activity: 'Occupational Therapy',
    setting: 'Therapy Room',
    comment: 'Avoided writing activities by putting her head on the desk, but completed it with extra fidget breaks.',
    triggers: ['Writing tasks with high fine-motor demand'],
    behaviorsOfConcern: ['Task avoidance/head on desk'],
    parentReplies: [
      { id: 'reply-3', author: 'Michael Chen', text: 'Thank you for giving her fidget breaks. We will practice drawing circles with her tonight.', timestamp: 1783881000000 }
    ],
    timestamp: 1783875000000
  }
];

export const initialGrowGlowDaily: GrowGlowDaily[] = [
  {
    studentId: 'student-1',
    date: '2026-07-10',
    grow: 'Working on staying in math without running to the sensory hall.',
    glow: 'Jimmy completed 12 full minutes of math independently on his checklist!',
    finalized: true,
    finalizedAt: '15:30'
  },
  {
    studentId: 'student-1',
    date: '2026-07-11',
    grow: 'Managing reactions when math worksheets get challenging.',
    glow: 'Jimmy was fantastic in Speech! He initiated greetings with two classmates by waving.',
    finalized: true,
    finalizedAt: '15:45'
  },
  {
    studentId: 'student-1',
    date: '2026-07-12',
    grow: 'Transitioning from iPad reading to paper tasks smoothly.',
    glow: 'Jimmy smiled at a friend and shared his crayons during morning circle today! 😊',
    finalized: false
  },
  {
    studentId: 'student-2',
    date: '2026-07-12',
    grow: 'Staying in work chair during intensive handwriting exercises.',
    glow: 'Lily was very gentle with sensory toys and shared her sparkle squishy with a classmate!',
    finalized: false
  }
];

export const initialBreakLogs: BreakLog[] = [
  {
    id: 'break-1',
    studentId: 'student-1',
    date: '2026-07-12',
    time: '09:30',
    workingFor: 'Toy Bin (Legos)',
    condition: 'Attend to reading task for 5 minutes',
    durationMinutes: 5,
    status: 'completed',
    completedAt: '09:35'
  },
  {
    id: 'break-2',
    studentId: 'student-1',
    date: '2026-07-12',
    time: '10:15',
    workingFor: 'iPad Bubble App',
    condition: 'Complete 3 math problems independently',
    durationMinutes: 5,
    status: 'pending'
  },
  {
    id: 'break-3',
    studentId: 'student-2',
    date: '2026-07-12',
    time: '09:45',
    workingFor: 'Sensory swing',
    condition: 'Draw three fine-motor tracing sheets',
    durationMinutes: 10,
    status: 'completed',
    completedAt: '09:55'
  }
];

export const initialTimerLogs: TimerLog[] = [
  {
    id: 'timer-1',
    studentId: 'student-1',
    date: '2026-07-12',
    category: 'focus',
    durationSeconds: 300, // 5 mins
    timestamp: 1783874400000,
    label: 'Independent reading time'
  },
  {
    id: 'timer-2',
    studentId: 'student-1',
    date: '2026-07-12',
    category: 'behavior',
    durationSeconds: 120, // 2 mins
    timestamp: 1783877600000,
    label: 'Meltdown escalation to calm-down'
  }
];

export const initialTeacherSettings: TeacherSettings = {
  appUrl: '',
  teacherName: 'Lead Teacher',
  teacherEmail: '',
  schoolName: 'Successville Elementary',
  schoolPrimaryColor: '#0284c7',
  schoolSecondaryColor: '#0f172a',
  schoolAccentColor: '#10b981',
  coTeachers: [],
  coTeachersEmails: [],
  enabledTabs: {
    timer: true,
    breaks: true,
    triggers: true,
    behaviorsOfConcern: true,
    accommodations: true
  },
  enabledGraphs: {
    scoresOverTime: true,
    goalsTracking: true,
    settingsAnalysis: true,
    triggersAnalysis: true,
    behaviorsOfConcernAnalysis: true
  },
  customGraphs: [],
  parentPortalVisibility: {
    scores: true,
    growGlow: true,
    supportPlan: true,
    progressTracks: true,
    pdfArchive: true
  },
  notificationsEnabled: true
};

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'parent',
    senderName: 'Sarah Vance',
    recipientId: 'student-1',
    text: 'Hello! I saw Jimmy\'s progress summary for yesterday. He had a great afternoon, thanks for the speech session feedback!',
    timestamp: Date.now() - 3600000 * 20
  },
  {
    id: 'msg-2',
    sender: 'teacher',
    senderName: 'Lead Teacher',
    recipientId: 'student-1',
    text: 'You are welcome, Sarah! Jimmy was extremely responsive during Speech and kept his hands to himself during transitions today as well.',
    timestamp: Date.now() - 3600000 * 18
  },
  {
    id: 'msg-3',
    sender: 'parent',
    senderName: 'Sarah Vance',
    recipientId: 'student-1',
    text: 'Wonderful. Let me know if there are specific worksheets we should review at home tonight.',
    timestamp: Date.now() - 3600000 * 2
  },
  {
    id: 'msg-4',
    sender: 'co_teacher',
    senderName: 'Lead Teacher',
    recipientId: 'co_teachers_staff',
    text: 'Good morning team! Just wanted to share that Lily Chen has occupational therapy at 9:30 AM today.',
    timestamp: Date.now() - 3600000 * 3
  }
];
