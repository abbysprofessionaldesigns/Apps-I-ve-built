import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  writeBatch 
} from 'firebase/firestore';
import { db } from '../firebase';

function checkDb() {
  if (!db) {
    throw new Error('Firebase DB is not initialized. Running in local-only offline mode.');
  }
}
import { 
  Student, 
  BehaviorLog, 
  GrowGlowDaily, 
  BreakLog, 
  TimerLog, 
  TeacherSettings, 
  EmailSimulation,
  ParentContactLog
} from '../types';
import { 
  initialStudents, 
  initialBehaviorLogs, 
  initialGrowGlowDaily, 
  initialBreakLogs, 
  initialTimerLogs, 
  initialTeacherSettings 
} from '../seedData';

// --- TEACHER PROFILE / SETTINGS ---
export async function getTeacherSettings(userId: string): Promise<TeacherSettings | null> {
  checkDb();
  try {
    const docRef = doc(db, 'teachers', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as TeacherSettings;
    }
  } catch (error) {
    console.error('Error fetching teacher settings:', error);
    throw error;
  }
  return null;
}

export async function saveTeacherSettingsToDb(userId: string, settings: TeacherSettings): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'teachers', userId);
    await setDoc(docRef, settings, { merge: true });
  } catch (error) {
    console.error('Error saving teacher settings:', error);
  }
}

// --- STUDENTS ---
export async function fetchStudentsFromDb(userId: string): Promise<Student[]> {
  checkDb();
  try {
    const q = query(collection(db, 'students'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const students: Student[] = [];
    querySnapshot.forEach((docSnap) => {
      students.push(docSnap.data() as Student);
    });
    return students;
  } catch (error) {
    console.error('Error fetching students:', error);
    throw error;
  }
}

export async function saveStudentToDb(userId: string, student: Student): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'students', student.id);
    await setDoc(docRef, { ...student, userId });
  } catch (error) {
    console.error('Error saving student:', error);
  }
}

export async function deleteStudentFromDb(studentId: string): Promise<void> {
  checkDb();
  try {
    await deleteDoc(doc(db, 'students', studentId));
  } catch (error) {
    console.error('Error deleting student:', error);
  }
}

// --- BEHAVIOR LOGS ---
export async function fetchBehaviorLogsFromDb(userId: string): Promise<BehaviorLog[]> {
  checkDb();
  try {
    const q = query(collection(db, 'behaviorLogs'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: BehaviorLog[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as BehaviorLog);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching behavior logs:', error);
    throw error;
  }
}

export async function saveBehaviorLogToDb(userId: string, log: BehaviorLog): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'behaviorLogs', log.id);
    await setDoc(docRef, { ...log, userId });
  } catch (error) {
    console.error('Error saving behavior log:', error);
  }
}

export async function deleteBehaviorLogFromDb(logId: string): Promise<void> {
  checkDb();
  try {
    await deleteDoc(doc(db, 'behaviorLogs', logId));
  } catch (error) {
    console.error('Error deleting behavior log:', error);
  }
}

// --- GROW GLOW DAILY ---
export async function fetchGrowGlowDailyFromDb(userId: string): Promise<GrowGlowDaily[]> {
  checkDb();
  try {
    const q = query(collection(db, 'growGlowDaily'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: GrowGlowDaily[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as GrowGlowDaily);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching grow glow daily:', error);
    throw error;
  }
}

export async function saveGrowGlowDailyToDb(userId: string, log: GrowGlowDaily): Promise<void> {
  checkDb();
  try {
    // We can use a combination of studentId and date as key to overwrite or update cleanly
    const key = `${log.studentId}_${log.date}`;
    const docRef = doc(db, 'growGlowDaily', key);
    await setDoc(docRef, { ...log, userId });
  } catch (error) {
    console.error('Error saving grow glow daily:', error);
  }
}

// --- BREAK LOGS ---
export async function fetchBreakLogsFromDb(userId: string): Promise<BreakLog[]> {
  checkDb();
  try {
    const q = query(collection(db, 'breakLogs'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: BreakLog[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as BreakLog);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching break logs:', error);
    throw error;
  }
}

export async function saveBreakLogToDb(userId: string, log: BreakLog): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'breakLogs', log.id);
    await setDoc(docRef, { ...log, userId });
  } catch (error) {
    console.error('Error saving break log:', error);
  }
}

// --- TIMER LOGS ---
export async function fetchTimerLogsFromDb(userId: string): Promise<TimerLog[]> {
  checkDb();
  try {
    const q = query(collection(db, 'timerLogs'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: TimerLog[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as TimerLog);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching timer logs:', error);
    throw error;
  }
}

export async function saveTimerLogToDb(userId: string, log: TimerLog): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'timerLogs', log.id);
    await setDoc(docRef, { ...log, userId });
  } catch (error) {
    console.error('Error saving timer log:', error);
  }
}

// --- EMAILS SIMULATION ---
export async function fetchEmailsFromDb(userId: string): Promise<EmailSimulation[]> {
  checkDb();
  try {
    const q = query(collection(db, 'emails'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: EmailSimulation[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as EmailSimulation);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching emails:', error);
    throw error;
  }
}

export async function saveEmailToDb(userId: string, email: EmailSimulation): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'emails', email.id);
    await setDoc(docRef, { ...email, userId });
  } catch (error) {
    console.error('Error saving email:', error);
  }
}

// --- FIRST-TIME USER SEEDING ---
export async function seedDefaultDataForNewUser(userId: string): Promise<void> {
  checkDb();
  try {
    console.log('Seeding default database records for user:', userId);
    
    // 1. Save Teacher Settings
    await saveTeacherSettingsToDb(userId, initialTeacherSettings);

    // 2. Save Students (Batch write is efficient)
    const batch = writeBatch(db);
    
    initialStudents.forEach((student) => {
      const docRef = doc(db, 'students', student.id);
      batch.set(docRef, { ...student, userId });
    });

    initialBehaviorLogs.forEach((log) => {
      const docRef = doc(db, 'behaviorLogs', log.id);
      batch.set(docRef, { ...log, userId });
    });

    initialGrowGlowDaily.forEach((log) => {
      const key = `${log.studentId}_${log.date}`;
      const docRef = doc(db, 'growGlowDaily', key);
      batch.set(docRef, { ...log, userId });
    });

    initialBreakLogs.forEach((log) => {
      const docRef = doc(db, 'breakLogs', log.id);
      batch.set(docRef, { ...log, userId });
    });

    initialTimerLogs.forEach((log) => {
      const docRef = doc(db, 'timerLogs', log.id);
      batch.set(docRef, { ...log, userId });
    });

    await batch.commit();
    console.log('Successfully completed seeding default data for user:', userId);
  } catch (error) {
    console.error('Error seeding default data:', error);
  }
}

// --- PARENT PORTAL QUERIES (Global lookup by parentCode) ---
export async function findStudentByParentCode(parentCode: string): Promise<Student | null> {
  checkDb();
  try {
    const q = query(
      collection(db, 'students'), 
      where('parentCode', '==', parentCode.toUpperCase().trim())
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].data() as Student;
    }
  } catch (error) {
    console.error('Error finding student by parent code:', error);
  }
  return null;
}

export async function fetchStudentDataForParent(studentId: string): Promise<{
  behaviorLogs: BehaviorLog[];
  growGlowDaily: GrowGlowDaily[];
  breakLogs: BreakLog[];
  timerLogs: TimerLog[];
}> {
  checkDb();
  try {
    // 1. Fetch Behavior Logs for this student
    const bQuery = query(collection(db, 'behaviorLogs'), where('studentId', '==', studentId));
    const bSnapshot = await getDocs(bQuery);
    const behaviorLogs: BehaviorLog[] = [];
    bSnapshot.forEach((docSnap) => {
      behaviorLogs.push(docSnap.data() as BehaviorLog);
    });

    // 2. Fetch Grow Glow Daily
    const ggQuery = query(collection(db, 'growGlowDaily'), where('studentId', '==', studentId));
    const ggSnapshot = await getDocs(ggQuery);
    const growGlowDaily: GrowGlowDaily[] = [];
    ggSnapshot.forEach((docSnap) => {
      growGlowDaily.push(docSnap.data() as GrowGlowDaily);
    });

    // 3. Fetch Break Logs
    const brQuery = query(collection(db, 'breakLogs'), where('studentId', '==', studentId));
    const brSnapshot = await getDocs(brQuery);
    const breakLogs: BreakLog[] = [];
    brSnapshot.forEach((docSnap) => {
      breakLogs.push(docSnap.data() as BreakLog);
    });

    // 4. Fetch Timer Logs
    const tQuery = query(collection(db, 'timerLogs'), where('studentId', '==', studentId));
    const tSnapshot = await getDocs(tQuery);
    const timerLogs: TimerLog[] = [];
    tSnapshot.forEach((docSnap) => {
      timerLogs.push(docSnap.data() as TimerLog);
    });

    return {
      behaviorLogs,
      growGlowDaily,
      breakLogs,
      timerLogs
    };
  } catch (error) {
    console.error('Error fetching data for parent portal:', error);
    return {
      behaviorLogs: [],
      growGlowDaily: [],
      breakLogs: [],
      timerLogs: []
    };
  }
}

// --- CO-TEACHER WORKSPACE DISCOVERY ---
export async function fetchSharedWorkspaces(email: string): Promise<{ userId: string; teacherName: string; teacherEmail: string }[]> {
  checkDb();
  try {
    const q = query(
      collection(db, 'teachers'),
      where('coTeachersEmails', 'array-contains', email.toLowerCase().trim())
    );
    const querySnapshot = await getDocs(q);
    const workspaces: { userId: string; teacherName: string; teacherEmail: string }[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      workspaces.push({
        userId: docSnap.id,
        teacherName: data.teacherName || 'Lead Teacher',
        teacherEmail: data.teacherEmail || 'classroom@example.com'
      });
    });
    return workspaces;
  } catch (error) {
    console.error('Error fetching shared workspaces:', error);
    throw error;
  }
}

// --- PARENT CONTACT LOGS ---
export async function fetchParentContactLogsFromDb(userId: string): Promise<ParentContactLog[]> {
  checkDb();
  try {
    const q = query(collection(db, 'parentContactLogs'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const logs: ParentContactLog[] = [];
    querySnapshot.forEach((docSnap) => {
      logs.push(docSnap.data() as ParentContactLog);
    });
    return logs;
  } catch (error) {
    console.error('Error fetching parent contact logs:', error);
    throw error;
  }
}

export async function saveParentContactLogToDb(userId: string, log: ParentContactLog): Promise<void> {
  checkDb();
  try {
    const docRef = doc(db, 'parentContactLogs', log.id);
    await setDoc(docRef, { ...log, userId });
  } catch (error) {
    console.error('Error saving parent contact log:', error);
  }
}

export async function deleteParentContactLogFromDb(logId: string): Promise<void> {
  checkDb();
  try {
    await deleteDoc(doc(db, 'parentContactLogs', logId));
  } catch (error) {
    console.error('Error deleting parent contact log:', error);
  }
}
