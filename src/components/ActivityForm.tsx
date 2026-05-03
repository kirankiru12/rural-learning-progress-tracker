import React, { useState } from 'react';
import { Student } from '../types';
import { Save, Calendar, BookOpen, Hash, CheckCircle, XCircle } from 'lucide-react';

interface ActivityFormProps {
  students: Student[];
  onSubmit: (data: {
    studentId: string;
    lessonName: string;
    date: Date;
    score: number;
    attendance: 'present' | 'absent';
  }) => void;
}

export function ActivityForm({ students, onSubmit }: ActivityFormProps) {
  const [studentId, setStudentId] = useState('');
  const [lessonName, setLessonName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [score, setScore] = useState(0);
  const [attendance, setAttendance] = useState<'present' | 'absent'>('present');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !lessonName) return;
    
    onSubmit({
      studentId,
      lessonName,
      date: new Date(date),
      score: attendance === 'present' ? score : 0,
      attendance,
    });

    // Reset some fields
    setLessonName('');
    setScore(0);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em] flex items-center gap-2">
          <BookOpen size={14} /> Student Selection
        </label>
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
          className="w-full p-4 bg-natural-muted border-none rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none transition-all font-medium text-natural-text"
        >
          <option value="">Choose Student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.studentId})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em] flex items-center gap-2">
          <Hash size={14} /> Subject / Lesson
        </label>
        <input
          type="text"
          value={lessonName}
          onChange={(e) => setLessonName(e.target.value)}
          placeholder="Enter lesson title..."
          required
          className="w-full p-4 bg-natural-muted border-none rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none transition-all font-medium text-natural-text placeholder:text-natural-sub"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em] flex items-center gap-2">
            <Calendar size={14} /> Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full p-4 bg-natural-muted border-none rounded-2xl focus:ring-2 focus:ring-natural-accent outline-none transition-all font-medium text-natural-text"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em]">
            Status
          </label>
          <div className="flex gap-2 p-1 bg-natural-muted rounded-2xl h-[56px] items-center">
            <button
              type="button"
              onClick={() => setAttendance('present')}
              className={`flex-1 h-full flex items-center justify-center gap-1 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                attendance === 'present' ? 'bg-white text-[#5A634E] shadow-sm' : 'text-natural-sub'
              }`}
            >
              <CheckCircle size={14} /> Present
            </button>
            <button
              type="button"
              onClick={() => setAttendance('absent')}
              className={`flex-1 h-full flex items-center justify-center gap-1 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                attendance === 'absent' ? 'bg-white text-[#C53030] shadow-sm' : 'text-natural-sub'
              }`}
            >
              <XCircle size={14} /> Absent
            </button>
          </div>
        </div>
      </div>

      {attendance === 'present' && (
        <div className="space-y-3 bg-natural-muted p-6 rounded-3xl">
          <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em] flex items-center justify-between">
            <span>Lesson Score</span>
            <span className="text-sm font-serif font-bold text-natural-accent">{score}%</span>
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="flex-1 h-1.5 bg-[#D6D6C8] rounded-lg appearance-none cursor-pointer accent-[#5A634E]"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        className="w-full bg-natural-accent hover:opacity-90 text-white font-bold py-5 rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 mt-4"
      >
        <Save size={20} /> Synchronize Record
      </button>
    </form>
  );
}
