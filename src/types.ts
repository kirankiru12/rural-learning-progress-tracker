import { Timestamp } from 'firebase/firestore';

export interface Student {
  id?: string;
  name: string;
  class: string;
  age: number;
  studentId: string;
  createdAt: Timestamp | Date;
}

export interface Activity {
  id?: string;
  studentId: string;
  lessonName: string;
  date: Timestamp | Date;
  score: number;
  attendance: 'present' | 'absent';
  createdAt: Timestamp | Date;
}

export type DashboardView = 'teacher' | 'admin' | 'student';

export interface ProgressStats {
  averageScore: number;
  attendancePercentage: number;
  completionRate: number;
  overallProgress: number;
}
