import React, { useState, useRef, useEffect } from 'react';
import { Student, ChatMessage } from '../types';
import { Send, Users, MessageSquare, ShieldCheck, Clock } from 'lucide-react';

interface TeacherChatCenterProps {
  students: Student[];
  chatMessages: ChatMessage[];
  onSendMessage: (sender: 'parent' | 'teacher' | 'co_teacher', senderName: string, recipientId: string, text: string) => void;
  teacherName: string;
}

export default function TeacherChatCenter({
  students,
  chatMessages,
  onSendMessage,
  teacherName
}: TeacherChatCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<'parents' | 'staff'>('parents');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students.length > 0 ? students[0].id : ''
  );
  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeSubTab, selectedStudentId]);

  // Filter messages for current view
  const currentMessages = chatMessages.filter(msg => {
    if (activeSubTab === 'parents') {
      return msg.recipientId === selectedStudentId && msg.sender !== 'co_teacher';
    } else {
      return msg.recipientId === 'co_teachers_staff';
    }
  });

  const activeStudent = students.find(s => s.id === selectedStudentId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    if (activeSubTab === 'parents') {
      onSendMessage('teacher', teacherName || 'Lead Teacher', selectedStudentId, inputMessage);
    } else {
      onSendMessage('co_teacher', teacherName || 'Lead Teacher', 'co_teachers_staff', inputMessage);
    }
    setInputMessage('');
  };

  return (
    <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[580px] animate-fade-in" id="teacher-chat-center-container">
      {/* Tab Switcher Headers */}
      <div className="bg-slate-50/80 border-b border-slate-100 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-sans font-black text-sm text-slate-800 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-sky-500" /> Interactive Chat Center
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">Secure messaging channels for real-time collaboration</p>
        </div>
        <div className="flex bg-slate-200/60 p-1 rounded-xl w-full sm:w-auto self-stretch sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveSubTab('parents')}
            className={`flex-1 sm:flex-initial text-3xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeSubTab === 'parents' ? 'bg-white text-sky-600 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Parent Threads
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('staff')}
            className={`flex-1 sm:flex-initial text-3xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
              activeSubTab === 'staff' ? 'bg-white text-sky-600 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Co-Teacher Lounge
          </button>
        </div>
      </div>

      {activeSubTab === 'parents' ? (
        <div className="flex-1 flex overflow-hidden min-h-0" id="parent-chat-layout">
          {/* Student Roster Sub-Sidebar */}
          <div className="w-56 sm:w-64 border-r border-slate-100 bg-slate-50/30 flex flex-col overflow-y-auto">
            <div className="p-3 border-b border-slate-100 bg-slate-50/50">
              <span className="text-4xs font-black uppercase tracking-widest text-slate-400">Classroom Families</span>
            </div>
            <div className="divide-y divide-slate-50">
              {students.map((student) => {
                const isSelected = student.id === selectedStudentId;
                const lastMsg = chatMessages
                  .filter(m => m.recipientId === student.id && m.sender !== 'co_teacher')
                  .slice(-1)[0];

                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`w-full text-left p-3 flex items-start gap-2.5 transition-all cursor-pointer ${
                      isSelected ? 'bg-sky-50/60 border-l-2 border-sky-500' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-full bg-slate-100 font-sans font-bold text-[10px] text-slate-500 flex items-center justify-center border shrink-0">
                      {student.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-baseline gap-1">
                        <h4 className="font-sans font-bold text-xs text-slate-700 truncate leading-tight">
                          {student.name}
                        </h4>
                        {lastMsg && (
                          <span className="text-[8px] text-slate-400 font-mono">
                            {new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5 leading-tight">
                        {student.parentName || 'Parent'}
                      </p>
                      <p className="text-[9px] text-slate-500 truncate mt-1 italic font-medium">
                        {lastMsg ? `"${lastMsg.text}"` : 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Chat Window */}
          <div className="flex-1 flex flex-col bg-white overflow-hidden">
            {activeStudent ? (
              <>
                {/* Chat Partner Header */}
                <div className="p-3 border-b border-slate-100 bg-slate-50/20 flex justify-between items-center">
                  <div>
                    <h4 className="font-sans font-bold text-xs text-slate-700 flex items-center gap-1.5">
                      Chat with {activeStudent.parentName || 'Guardian'} 
                      <span className="text-[10px] font-semibold text-sky-500 bg-sky-50 px-2 py-0.2 rounded-full font-mono">
                        Code: {activeStudent.parentCode}
                      </span>
                    </h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Parent of {activeStudent.name} • {activeStudent.parentEmail}</p>
                  </div>
                </div>

                {/* Messages Body */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/20">
                  {currentMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mb-2">
                        <MessageSquare className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-xs text-slate-500 font-medium">No messages in this thread yet.</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 max-w-[200px]">Send a welcoming greeting to initiate the daily progress channel!</p>
                    </div>
                  ) : (
                    currentMessages.map((msg) => {
                      const isMe = msg.sender === 'teacher';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                        >
                          <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-normal font-sans ${
                            isMe 
                              ? 'bg-sky-500 text-white rounded-br-none' 
                              : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-3xs'
                          }`}>
                            <p>{msg.text}</p>
                          </div>
                          <span className="text-[9px] text-slate-400 font-mono mt-1 px-1 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Controls */}
                <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2">
                  <input
                    type="text"
                    placeholder={`Type response to ${activeStudent.parentName || 'Parent'}...`}
                    className="flex-grow text-xs px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-sky-500 font-medium bg-white"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={!inputMessage.trim()}
                    className={`p-2 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                      inputMessage.trim() 
                        ? 'bg-sky-500 text-white hover:bg-sky-650' 
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <Users className="w-10 h-10 stroke-1 mb-2 text-slate-350" />
                <p className="text-xs">Select a student families thread from the list on the left to begin messaging.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Teacher & Co-Teacher lounge */
        <div className="flex-1 flex flex-col bg-white overflow-hidden min-h-0" id="staff-chat-layout">
          {/* Header */}
          <div className="p-3 border-b border-slate-100 bg-indigo-50/10 flex justify-between items-center shrink-0">
            <div>
              <h4 className="font-sans font-bold text-xs text-indigo-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-500" /> Staff Coordination lounge
              </h4>
              <p className="text-[9px] text-slate-400 mt-0.5">Secure channel for Lead Teachers, Co-Teachers, & Behavior Specialists</p>
            </div>
            <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
              Lead & Co-Caseload Team
            </span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-indigo-50/5">
            {currentMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center mb-2">
                  <Users className="w-5 h-5 text-indigo-400" />
                </div>
                <p className="text-xs text-indigo-950 font-bold">Welcome to the Lounge!</p>
                <p className="text-[10px] text-slate-400 mt-0.5 max-w-[240px]">
                  Send quick coordination notes, schedules shifts, IEP updates, or classroom coverage messages safely.
                </p>
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isMe = msg.senderName === teacherName || msg.sender === 'teacher';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-normal font-sans ${
                      isMe 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none shadow-3xs'
                    }`}>
                      <p>{msg.text}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono mt-1 px-1 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {msg.senderName} ({msg.sender === 'teacher' ? 'Lead' : 'Co-Teacher'}) • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Controls */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 shrink-0">
            <input
              type="text"
              placeholder="Post team reminder or coordination update to Lounge..."
              className="flex-grow text-xs px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 font-medium bg-white"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className={`p-2 rounded-xl flex items-center justify-center cursor-pointer transition-colors ${
                inputMessage.trim() 
                  ? 'bg-indigo-600 text-white hover:bg-indigo-750' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
