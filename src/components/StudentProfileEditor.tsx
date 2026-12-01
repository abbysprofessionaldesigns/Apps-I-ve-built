import React, { useState } from 'react';
import { Student, ScheduleItem } from '../types';
import { 
  Plus, Trash2, Save, User, Key, Heart, ShieldAlert, Sliders, Calendar, 
  BookOpen, Smile, Copy, Check, Phone, MapPin, UploadCloud, FileText, 
  Cake, HelpCircle, GraduationCap, Sparkles 
} from 'lucide-react';

interface EditorProps {
  key?: string;
  student: Student;
  onUpdateStudent: (updated: Student) => void;
  onApplyClasswideScoreRange?: (min: number, max: number, minLabel: string, maxLabel: string) => void;
  onDeleteStudent?: (studentId: string) => void;
  appUrl?: string;
}

const STANDARD_ELIGIBILITY_CATEGORIES = [
  'Autism Spectrum Disorder (ASD)',
  'Speech or Language Impairment (SLI)',
  'Specific Learning Disability (SLD)',
  'Other Health Impairment (OHI - ADHD, etc.)',
  'Emotional Handicapped (EH)',
  'Developmental Delay (DD)',
  'Intellectual Disability (ID)',
  'Multiple Disabilities (MD)',
  'Deaf-Blindness',
  'Hearing Impairment / Deafness',
  'Visual Impairment / Blindness',
  'Orthopedic Impairment',
  'Traumatic Brain Injury (TBI)',
];

const PRESET_AVATARS = [
  '🦊', '🐼', '🐨', '🦁', '🦖', '🚀', '🎨', '⚽', '🎒', '🧠', '🦉', '🍎', '⭐', '🦸', '🧜'
];

export default function StudentProfileEditor({ student, onUpdateStudent, onApplyClasswideScoreRange, onDeleteStudent, appUrl }: EditorProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'about' | 'guardian' | 'iep_docs' | 'goals_plans' | 'schedule'>('about');

  // Local state for all fields
  const [parentName, setParentName] = useState(student.parentName);
  const [parentEmail, setParentEmail] = useState(student.parentEmail);
  const [parentPhone, setParentPhone] = useState(student.parentPhone || '');
  const [parentAddress, setParentAddress] = useState(student.parentAddress || '');
  const [parentName2, setParentName2] = useState(student.parentName2 || '');
  const [parentEmail2, setParentEmail2] = useState(student.parentEmail2 || '');
  const [parentPhone2, setParentPhone2] = useState(student.parentPhone2 || '');
  const [parentAddress2, setParentAddress2] = useState(student.parentAddress2 || '');
  const [parentCode, setParentCode] = useState(student.parentCode);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // About Me fields
  const [birthday, setBirthday] = useState(student.birthday || '');
  const [iepConferenceDueDate, setIepConferenceDueDate] = useState(student.iepConferenceDueDate || '');
  const [eligibilityCategories, setEligibilityCategories] = useState<string[]>(student.eligibilityCategories || []);
  const [profilePic, setProfilePic] = useState(student.profilePic || '');
  const [customEligibility, setCustomEligibility] = useState('');

  // IEP and Behavior Plan files
  const [iepFile, setIepFile] = useState(student.iepFile || null);
  const [behaviorPlanFile, setBehaviorPlanFile] = useState(student.behaviorPlanFile || null);
  const [iepDragActive, setIepDragActive] = useState(false);
  const [bipDragActive, setBipDragActive] = useState(false);

  const handleIepFile = (file: File) => {
    setIepFile({
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: file.type
    });
  };

  const handleBipFile = (file: File) => {
    setBehaviorPlanFile({
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: file.type
    });
  };
  
  // Schedule state
  const [schedule, setSchedule] = useState<ScheduleItem[]>(student.schedule);
  const [newTime, setNewTime] = useState('');
  const [newActivity, setNewActivity] = useState('');

  // Goals, Accommodations, Triggers, Concerns state
  const [goals, setGoals] = useState<string[]>(student.goals);
  const [newGoal, setNewGoal] = useState('');

  const [accommodations, setAccommodations] = useState<string[]>(student.accommodations);
  const [newAccommodation, setNewAccommodation] = useState('');

  const [triggers, setTriggers] = useState<string[]>(student.triggers);
  const [newTrigger, setNewTrigger] = useState('');

  const [behaviorsOfConcern, setBehaviorsOfConcern] = useState<string[]>(student.behaviorsOfConcern);
  const [newConcern, setNewConcern] = useState('');

  // Rating scale config
  const [minScore, setMinScore] = useState(student.scoreRange.min);
  const [maxScore, setMaxScore] = useState(student.scoreRange.max);
  const [minLabel, setMinLabel] = useState(student.scoreRange.minLabel);
  const [maxLabel, setMaxLabel] = useState(student.scoreRange.maxLabel);

  const [successMsg, setSuccessMsg] = useState(false);

  // Profile pic file upload handler (converts to base64)
  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setProfilePic(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Age Calculator
  const getAge = (birthdayString: string) => {
    if (!birthdayString) return '';
    const birthDate = new Date(birthdayString);
    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    
    if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
      years--;
      months += 12;
    }
    if (today.getDate() < birthDate.getDate()) {
      months--;
      if (months < 0) {
        months += 12;
        years--;
      }
    }
    
    if (years === 0) {
      return `${months} ${months === 1 ? 'month' : 'months'} old`;
    }
    return `${years} ${years === 1 ? 'year' : 'years'} ${months > 0 ? `and ${months} ${months === 1 ? 'month' : 'months'}` : ''} old`;
  };

  // Toggle category
  const toggleCategory = (cat: string) => {
    if (eligibilityCategories.includes(cat)) {
      setEligibilityCategories(eligibilityCategories.filter(c => c !== cat));
    } else {
      setEligibilityCategories([...eligibilityCategories, cat]);
    }
  };

  // Add Custom Category
  const handleAddCustomEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEligibility.trim()) return;
    if (!eligibilityCategories.includes(customEligibility.trim())) {
      setEligibilityCategories([...eligibilityCategories, customEligibility.trim()]);
    }
    setCustomEligibility('');
  };

  // Save everything back to parent state
  const handleSaveAll = () => {
    const updatedStudent: Student = {
      ...student,
      parentName,
      parentEmail,
      parentPhone,
      parentAddress,
      parentName2,
      parentEmail2,
      parentPhone2,
      parentAddress2,
      birthday,
      iepConferenceDueDate: iepConferenceDueDate || undefined,
      eligibilityCategories,
      profilePic,
      iepFile: iepFile || undefined,
      behaviorPlanFile: behaviorPlanFile || undefined,
      parentCode: parentCode.trim().toUpperCase(),
      schedule,
      goals,
      accommodations,
      triggers,
      behaviorsOfConcern,
      scoreRange: {
        min: Number(minScore),
        max: Number(maxScore),
        minLabel,
        maxLabel
      }
    };
    onUpdateStudent(updatedStudent);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  // Schedule Helpers
  const addScheduleItem = () => {
    if (!newTime.trim() || !newActivity.trim()) return;
    const newItem: ScheduleItem = {
      id: `sch-${Date.now()}`,
      time: newTime,
      activity: newActivity
    };
    const updated = [...schedule, newItem];
    setSchedule(updated);
    setNewTime('');
    setNewActivity('');
  };

  const removeScheduleItem = (id: string) => {
    setSchedule(schedule.filter(s => s.id !== id));
  };

  // List additions
  const handleAddGoal = () => {
    if (!newGoal.trim()) return;
    setGoals([...goals, newGoal.trim()]);
    setNewGoal('');
  };

  const handleAddAccommodation = () => {
    if (!newAccommodation.trim()) return;
    setAccommodations([...accommodations, newAccommodation.trim()]);
    setNewAccommodation('');
  };

  const handleAddTrigger = () => {
    if (!newTrigger.trim()) return;
    setTriggers([...triggers, newTrigger.trim()]);
    setNewTrigger('');
  };

  const handleAddConcern = () => {
    if (!newConcern.trim()) return;
    setBehaviorsOfConcern([...behaviorsOfConcern, newConcern.trim()]);
    setNewConcern('');
  };

  return (
    <div className="space-y-6">
      
      {/* Banner & Save Button */}
      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-sans font-semibold text-slate-800 text-sm">Individualized Settings Hub</h3>
          <p className="font-sans text-xs text-slate-500">Customize scale bounds, schedules, parent keys, targets, and support factors for {student.name}</p>
        </div>
        
        <div className="flex items-center gap-3">
          {successMsg && (
            <span className="text-2xs font-sans font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 animate-fade-in">
              ✓ Profile settings saved!
            </span>
          )}

          {showDeleteConfirm ? (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-150 p-1.5 rounded-lg animate-fade-in">
              <span className="text-[10px] text-rose-600 font-bold uppercase tracking-wider px-1">Delete student {student.name}?</span>
              <button
                type="button"
                onClick={() => {
                  if (onDeleteStudent) {
                    onDeleteStudent(student.id);
                  }
                  setShowDeleteConfirm(false);
                }}
                className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-2 py-1 bg-slate-250 hover:bg-slate-300 text-slate-700 font-sans text-xs font-semibold rounded-md border border-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            onDeleteStudent && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-sans text-xs font-semibold rounded-lg border border-rose-100 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Student
              </button>
            )
          )}

          <button
            onClick={handleSaveAll}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white font-sans text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Profile Configurations
          </button>
        </div>
      </div>

      {/* HORIZONTAL TAB CONTROL */}
      <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-3xs flex flex-wrap gap-1">
        <button
          onClick={() => setActiveTab('about')}
          className={`text-2xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'about' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-3.5 h-3.5" /> About Me
        </button>

        <button
          onClick={() => setActiveTab('guardian')}
          className={`text-2xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'guardian' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Phone className="w-3.5 h-3.5" /> Guardian & Access
        </button>

        <button
          onClick={() => setActiveTab('iep_docs')}
          className={`text-2xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'iep_docs' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5" /> IEP & BIP Files
        </button>

        <button
          onClick={() => setActiveTab('goals_plans')}
          className={`text-2xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'goals_plans' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" /> Goals & Supports
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`text-2xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'schedule' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" /> Activity Schedule
        </button>
      </div>

      {/* TAB WINDOWS CONTAINER */}
      <div className="animate-fade-in">
        
        {/* TAB 1: ABOUT ME */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Column: Avatar & Birthday */}
            <div className="md:col-span-5 bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-6">
              
              {/* Profile Photo Upload */}
              <div className="space-y-4">
                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">
                  Student Profile Picture
                </span>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Visual Display */}
                  <div className="shrink-0">
                    {profilePic ? (
                      profilePic.startsWith('data:image') ? (
                        <img 
                          src={profilePic} 
                          alt={student.name} 
                          className="w-20 h-20 rounded-full object-cover border-2 border-sky-400 shadow-xs" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-sky-50 border-2 border-sky-400 flex items-center justify-center text-4xl shadow-xs">
                          {profilePic}
                        </div>
                      )
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-sans font-bold text-xl">
                        {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 flex-1 w-full text-center sm:text-left">
                    <p className="font-sans text-2xs text-slate-600 leading-snug">
                      Upload a custom student photo, or choose a fun avatar below. This picture will appear on the Home Screen!
                    </p>
                    <label className="inline-block px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-3xs font-bold uppercase tracking-wider rounded-lg border border-sky-200 cursor-pointer transition-colors">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleProfilePicUpload} 
                        className="hidden" 
                      />
                      Upload Photo
                    </label>
                    {profilePic && (
                      <button
                        type="button"
                        onClick={() => setProfilePic('')}
                        className="ml-2 inline-block px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-3xs font-bold uppercase tracking-wider rounded-lg border border-rose-200 cursor-pointer transition-colors"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* Preset Avatars Selection */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="block text-3xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Quick Preset Avatars
                  </span>
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {PRESET_AVATARS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setProfilePic(emoji)}
                        className={`w-9 h-9 text-base rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                          profilePic === emoji 
                            ? 'bg-sky-50 border-sky-400 scale-105 shadow-3xs' 
                            : 'bg-white border-slate-150 hover:bg-slate-50'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Student Birthday */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">
                  Student Birthday
                </span>

                <div className="space-y-2">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Cake className="w-4 h-4" />
                    </div>
                    <input
                      type="date"
                      className="w-full text-xs pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
                      value={birthday}
                      onChange={(e) => setBirthday(e.target.value)}
                    />
                  </div>
                  
                  {birthday && (
                    <div className="p-3 bg-amber-50/50 border border-amber-100/30 rounded-xl flex items-center gap-2 text-2xs text-amber-800 font-semibold animate-fade-in">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-bounce" />
                      <span>Age: {getAge(birthday)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* IEP Conference Due Date */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">
                  IEP Conference Due Date
                </span>

                <div className="space-y-2">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      type="date"
                      className="w-full text-xs pl-9 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sky-500 bg-white font-semibold text-slate-700"
                      value={iepConferenceDueDate}
                      onChange={(e) => setIepConferenceDueDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Special Ed Eligibility Categories */}
            <div className="md:col-span-7 bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                <GraduationCap className="w-4.5 h-4.5 text-sky-500" /> Special Education Eligibility Category
              </h4>
              <p className="font-sans text-2xs text-slate-500 leading-normal mb-1">
                Select one or more IDEA special education eligibility categories that apply to this student to help keep class resources aligned.
              </p>

              {/* Tag grid selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1">
                {STANDARD_ELIGIBILITY_CATEGORIES.map((cat) => {
                  const isSelected = eligibilityCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`text-left px-3 py-2 text-3xs font-medium rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                        isSelected 
                          ? 'bg-sky-50 border-sky-400 text-sky-800 shadow-3xs' 
                          : 'bg-white border-slate-150 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{cat}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0 ml-1" />}
                    </button>
                  );
                })}
              </div>

              {/* Custom eligibility add */}
              <form onSubmit={handleAddCustomEligibility} className="pt-2 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  placeholder="Type a custom category / classification..."
                  className="flex-1 text-2xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                  value={customEligibility}
                  onChange={(e) => setCustomEligibility(e.target.value)}
                />
                <button
                  type="submit"
                  className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-2xs font-semibold rounded-lg border border-slate-250 transition-colors"
                >
                  Add Custom
                </button>
              </form>

              {/* Current tags summary */}
              <div className="pt-2">
                <span className="block text-4xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Selected Classifications ({eligibilityCategories.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {eligibilityCategories.length === 0 ? (
                    <span className="text-3xs text-slate-400 italic">No categories selected yet.</span>
                  ) : (
                    eligibilityCategories.map((cat) => (
                      <span 
                        key={cat} 
                        className="inline-flex items-center gap-1 bg-sky-50 text-sky-800 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-sky-100 animate-fade-in"
                      >
                        {cat}
                        <button
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className="hover:text-rose-600 font-bold ml-0.5"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: GUARDIAN & ACCESS */}
        {activeTab === 'guardian' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Guardian Contact details */}
            <div className="space-y-6">
              {/* Primary Guardian */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                  <User className="w-4 h-4 text-sky-500" /> Parent #1 Info
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Parent #1 / Guardian Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden font-semibold text-slate-700"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Parent #1 Contact Email *
                    </label>
                    <input
                      type="email"
                      required
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden font-semibold text-slate-700"
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-sky-500" /> Parent #1 Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. (555) 019-2834"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden text-slate-700"
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-sky-500" /> Parent #1 Mailing Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 123 Maple St, Springfield"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden text-slate-700"
                      value={parentAddress}
                      onChange={(e) => setParentAddress(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Secondary Guardian (Optional) */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                  <User className="w-4 h-4 text-emerald-500" /> Secondary Guardian Info (Optional)
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Second Guardian / Parent Name
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={parentName2}
                      onChange={(e) => setParentName2(e.target.value)}
                      placeholder="e.g. Jane Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Second Guardian Email Address
                    </label>
                    <input
                      type="email"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={parentEmail2}
                      onChange={(e) => setParentEmail2(e.target.value)}
                      placeholder="e.g. jane.doe@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-emerald-500" /> Second Guardian Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. (555) 019-2834"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={parentPhone2}
                      onChange={(e) => setParentPhone2(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-500" /> Second Guardian Mailing Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 123 Maple St, Springfield"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={parentAddress2}
                      onChange={(e) => setParentAddress2(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Portal Access Code & Customized score limits */}
            <div className="space-y-6">
              
              {/* Access code */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                  <Key className="w-3.5 h-3.5 text-amber-500" /> Portal Access Code
                </h4>

                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden font-mono font-bold uppercase"
                      value={parentCode}
                      onChange={(e) => setParentCode(e.target.value)}
                      placeholder="e.g. JIMMY77"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const hostUrl = appUrl || window.location.origin;
                        const invitation = `Hello! You can securely access ${student.name}'s daily schedule, goals, and behavior records on our digital classroom portal.\n\nPortal Link: ${hostUrl}\nYour Verification Code: ${parentCode.toUpperCase()}`;
                        navigator.clipboard.writeText(invitation);
                        setCopiedInvite(true);
                        setTimeout(() => setCopiedInvite(false), 2000);
                      }}
                      className={`px-3 py-2 text-2xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
                        copiedInvite
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {copiedInvite ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Invite
                        </>
                      )}
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-400 leading-relaxed block mt-1.5">
                    Parents enter this unique code to securely view only their child's portal. Do not share other student codes.
                  </span>
                </div>
              </div>

              {/* Score scale limits */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
                <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-sky-500" /> Customizable Score System
                </h4>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Min Rating Value
                      </label>
                      <input
                        type="number"
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden font-mono"
                        value={minScore}
                        onChange={(e) => setMinScore(Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Max Rating Value
                      </label>
                      <input
                        type="number"
                        className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden font-mono"
                        value={maxScore}
                        onChange={(e) => setMaxScore(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Description for Minimum Score (pole label)
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={minLabel}
                      onChange={(e) => setMinLabel(e.target.value)}
                      placeholder="e.g. Really struggled today"
                    />
                  </div>

                  <div>
                    <label className="block text-3xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Description for Maximum Score (pole label)
                    </label>
                    <input
                      type="text"
                      className="w-full text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-hidden"
                      value={maxLabel}
                      onChange={(e) => setMaxLabel(e.target.value)}
                      placeholder="e.g. Was fantastic"
                    />
                  </div>

                  {onApplyClasswideScoreRange && (
                    <button
                      type="button"
                      onClick={() => onApplyClasswideScoreRange(Number(minScore), Number(maxScore), minLabel, maxLabel)}
                      className="mt-2 w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Apply this score range to entire class
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: IEP & BIP FILES */}
        {activeTab === 'iep_docs' && (
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
            <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-sky-500" /> IEP & Behavior Plan Files
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* IEP Doc Zone */}
              <div className="space-y-2">
                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">
                  Individualized Education Program (IEP)
                </span>
                
                {iepFile ? (
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 animate-fade-in">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-sky-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-700 truncate max-w-[180px]">{iepFile.name}</p>
                        <p className="text-4xs font-mono text-slate-400">
                          {(iepFile.size / 1024).toFixed(1)} KB • {iepFile.uploadedAt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIepFile(null)}
                      className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIepDragActive(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setIepDragActive(false); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIepDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleIepFile(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => document.getElementById('iep-file-input')?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                      iepDragActive
                        ? 'border-sky-500 bg-sky-50/50'
                        : 'border-slate-200 hover:border-sky-400 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="file"
                      id="iep-file-input"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleIepFile(e.target.files[0]);
                        }
                      }}
                    />
                    <UploadCloud className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                    <p className="text-xs font-medium text-slate-600">Drag & drop IEP file, or <span className="text-sky-500 font-semibold underline">browse</span></p>
                    <p className="text-[10px] text-slate-400 mt-1">Accepts PDF, DOCX, or Image (Max 10MB)</p>
                  </div>
                )}
              </div>

              {/* Behavior Plan Doc Zone */}
              <div className="space-y-2">
                <span className="block text-3xs font-bold uppercase tracking-wider text-gray-500">
                  Behavior Intervention Plan (BIP)
                </span>
                
                {behaviorPlanFile ? (
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 animate-fade-in">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-700 truncate max-w-[180px]">{behaviorPlanFile.name}</p>
                        <p className="text-4xs font-mono text-slate-400">
                          {(behaviorPlanFile.size / 1024).toFixed(1)} KB • {behaviorPlanFile.uploadedAt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBehaviorPlanFile(null)}
                      className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setBipDragActive(true); }}
                    onDragLeave={(e) => { e.preventDefault(); setBipDragActive(false); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setBipDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleBipFile(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => document.getElementById('bip-file-input')?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                      bipDragActive
                        ? 'border-amber-500 bg-amber-50/50'
                        : 'border-slate-200 hover:border-amber-400 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="file"
                      id="bip-file-input"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleBipFile(e.target.files[0]);
                        }
                      }}
                    />
                    <UploadCloud className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                    <p className="text-xs font-medium text-slate-600">Drag & drop BIP file, or <span className="text-sky-500 font-semibold underline">browse</span></p>
                    <p className="text-[10px] text-slate-400 mt-1">Accepts PDF, DOCX, or Image (Max 10MB)</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: IEP TARGET BEHAVIORS & GOALS */}
        {activeTab === 'goals_plans' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Goals list */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                <Heart className="w-4 h-4 text-sky-500" /> Individualized IEP Behavior Goals
              </h4>

              {/* Goal Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New Goal (e.g. Maintain hands to self)..."
                  className="flex-1 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddGoal}
                  className="px-3 bg-sky-500 text-white rounded-lg flex items-center justify-center text-xs hover:bg-sky-600 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Goals List */}
              <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
                {goals.length === 0 ? (
                  <p className="text-2xs text-gray-400 italic py-4 text-center">No individualized goals configured yet.</p>
                ) : (
                  goals.map((goal, idx) => (
                    <div key={idx} className="flex items-start justify-between p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 text-2xs">
                      <span className="font-sans text-slate-600 leading-normal flex-1 pr-3">🎯 {goal}</span>
                      <button
                        type="button"
                        onClick={() => setGoals(goals.filter((_, i) => i !== idx))}
                        className="text-slate-300 hover:text-rose-500 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Accommodations Plan */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-500" /> Accommodation Plan & Aids
              </h4>

              {/* Accommodation Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add aid (e.g. noise-cancelling headphones)..."
                  className="flex-1 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  value={newAccommodation}
                  onChange={(e) => setNewAccommodation(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddAccommodation}
                  className="px-3 bg-sky-500 text-white rounded-lg flex items-center justify-center text-xs hover:bg-sky-600 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Accommodations List */}
              <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
                {accommodations.length === 0 ? (
                  <p className="text-2xs text-gray-400 italic py-4 text-center">No accommodations configured yet.</p>
                ) : (
                  accommodations.map((acc, idx) => (
                    <div key={idx} className="flex items-start justify-between p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 text-2xs">
                      <span className="font-sans text-slate-600 leading-normal flex-1 pr-3">✏️ {acc}</span>
                      <button
                        type="button"
                        onClick={() => setAccommodations(accommodations.filter((_, i) => i !== idx))}
                        className="text-slate-300 hover:text-rose-500 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Antecedent triggers */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                <Smile className="w-4 h-4 text-sky-500" /> Antecedent Triggers Config
              </h4>

              {/* Trigger Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add trigger (e.g. unexpected schedule change)..."
                  className="flex-1 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddTrigger}
                  className="px-3 bg-sky-500 text-white rounded-lg flex items-center justify-center text-xs hover:bg-sky-600 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Triggers List */}
              <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
                {triggers.length === 0 ? (
                  <p className="text-2xs text-gray-400 italic py-4 text-center">No triggers configured yet.</p>
                ) : (
                  triggers.map((trig, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 text-2xs">
                      <span className="font-sans text-slate-600 truncate flex-1 pr-3">⚡ {trig}</span>
                      <button
                        type="button"
                        onClick={() => setTriggers(triggers.filter((_, i) => i !== idx))}
                        className="text-slate-300 hover:text-rose-500 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Behaviors of concern */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-sky-500" /> Target Behaviors of Concern
              </h4>

              {/* Concern Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add behavior (e.g. screaming/crying)..."
                  className="flex-1 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-lg focus:outline-hidden"
                  value={newConcern}
                  onChange={(e) => setNewConcern(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAddConcern}
                  className="px-3 bg-sky-500 text-white rounded-lg flex items-center justify-center text-xs hover:bg-sky-600 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Concern List */}
              <div className="max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
                {behaviorsOfConcern.length === 0 ? (
                  <p className="text-2xs text-gray-400 italic py-4 text-center">No behaviors of concern configured.</p>
                ) : (
                  behaviorsOfConcern.map((con, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-slate-50/50 rounded-lg border border-slate-100/50 text-2xs">
                      <span className="font-sans text-slate-600 truncate flex-1 pr-3">⚠️ {con}</span>
                      <button
                        type="button"
                        onClick={() => setBehaviorsOfConcern(behaviorsOfConcern.filter((_, i) => i !== idx))}
                        className="text-slate-300 hover:text-rose-500 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: SCHEDULE BLOCKS */}
        {activeTab === 'schedule' && (
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4 max-w-2xl mx-auto">
            <h4 className="font-sans font-medium text-slate-800 text-sm pb-2 border-b border-gray-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-500" /> Active Schedule / Activity Blocks
            </h4>

            {/* Schedule Builder Inputs */}
            <div className="flex gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
              <input
                type="text"
                placeholder="Time (e.g. 09:30 AM)"
                className="w-1/3 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-md focus:outline-hidden bg-white"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
              />
              <input
                type="text"
                placeholder="Activity (e.g. Math workshop)"
                className="flex-1 text-2xs px-2.5 py-1.5 border border-gray-200 rounded-md focus:outline-hidden bg-white"
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
              />
              <button
                type="button"
                onClick={addScheduleItem}
                className="px-3 bg-sky-500 text-white rounded-md flex items-center justify-center text-xs hover:bg-sky-600 transition-colors cursor-pointer"
              >
                Add
              </button>
            </div>

            {/* Schedule List */}
            <div className="max-h-[300px] overflow-y-auto space-y-1.5 pr-1">
              {schedule.length === 0 ? (
                <p className="text-2xs text-gray-400 italic py-4 text-center">No schedule blocks configured yet.</p>
              ) : (
                schedule.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg border border-slate-100/50 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-gray-400 bg-slate-100 px-1.5 py-0.5 rounded-sm font-semibold">{item.time}</span>
                      <span className="font-medium text-slate-700">{item.activity}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeScheduleItem(item.id)}
                      className="p-1 text-slate-300 hover:text-rose-500 rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
