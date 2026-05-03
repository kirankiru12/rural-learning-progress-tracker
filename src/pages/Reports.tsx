import { useState, useEffect, useMemo } from 'react';
import { collection, getDocs, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Student, Activity, ProgressStats } from '../types';
import { Charts } from '../components/Charts';
import { calculateProgress, getStatusColor } from '../lib/utils';
import { User, Calendar, BookCheck, TrendingUp, ChevronLeft } from 'lucide-react';

export default function Reports() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStudents() {
      try {
        const snap = await getDocs(query(collection(db, 'students'), orderBy('name', 'asc')));
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
        setStudents(data);
        if (data.length > 0) setSelectedStudentId(data[0].id!);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStudents();
  }, []);

  useEffect(() => {
    if (!selectedStudentId) return;
    async function fetchActivities() {
      try {
        const q = query(
          collection(db, 'activities'), 
          where('studentId', '==', selectedStudentId),
          orderBy('date', 'asc')
        );
        const snap = await getDocs(q);
        setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Activity)));
      } catch (err) {
        console.error(err);
      }
    }
    fetchActivities();
  }, [selectedStudentId]);

  const stats = useMemo((): ProgressStats | null => {
    if (activities.length === 0) return null;

    const presentActivities = activities.filter(a => a.attendance === 'present');
    const averageScore = presentActivities.length > 0 
      ? presentActivities.reduce((acc, curr) => acc + curr.score, 0) / presentActivities.length 
      : 0;
    
    const attendancePercentage = (activities.filter(a => a.attendance === 'present').length / activities.length) * 100;
    
    // Assume completionRate is percentage of lessons done vs some target (e.g. 10 lessons per month, let's just say total unique lessons / 10 for demo)
    const uniqueLessons = new Set(activities.map(a => a.lessonName)).size;
    const completionRate = Math.min((uniqueLessons / 12) * 100, 100); // Demo logic: 12 lessons is 100%

    return {
      averageScore,
      attendancePercentage,
      completionRate,
      overallProgress: calculateProgress(averageScore, attendancePercentage, completionRate)
    };
  }, [activities]);

  const chartData = activities.map(a => ({
    name: a.date instanceof Timestamp ? a.date.toDate().toLocaleDateString() : 
          a.date instanceof Date ? a.date.toLocaleDateString() : 
          new Date(a.date).toLocaleDateString(),
    score: a.score
  }));

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  if (loading) return (
    <div className="flex justify-center p-12">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-2xl font-serif font-bold text-natural-text">Student Reports</h2>
        <p className="text-sm text-natural-sub font-medium mt-1">In-depth performance analysis.</p>
      </div>

      <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm sticky top-[80px] z-10 transition-all">
        <label className="text-[10px] font-bold text-natural-sub uppercase tracking-[0.2em] mb-2 block">Viewing Profile</label>
        <select
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          className="w-full p-0 bg-transparent border-none rounded-lg text-xl font-serif font-bold text-natural-accent focus:ring-0 outline-none cursor-pointer"
        >
          {students.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
          ))}
        </select>
      </div>

      {stats ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4">
            <div className={`p-8 rounded-[40px] border-2 shadow-sm flex flex-col items-center justify-center text-center space-y-3 transition-colors ${getStatusColor(stats.overallProgress)}`}>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80 decoration-slate-400">Standardized Progress Score</span>
              <span className="text-6xl font-serif font-black tracking-tighter">{Math.round(stats.overallProgress)}</span>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Composite Metric</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm text-center">
              <TrendingUp size={16} className="mx-auto mb-2 text-[#5A634E]" />
              <p className="text-[10px] font-bold text-natural-sub uppercase tracking-widest">Avg Sc.</p>
              <p className="text-xl font-serif font-bold text-natural-text mt-1">{Math.round(stats.averageScore)}%</p>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm text-center">
              <Calendar size={16} className="mx-auto mb-2 text-[#3182CE]" />
              <p className="text-[10px] font-bold text-natural-sub uppercase tracking-widest">Atten.</p>
              <p className="text-xl font-serif font-bold text-natural-text mt-1">{Math.round(stats.attendancePercentage)}%</p>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-natural-border shadow-sm text-center">
              <BookCheck size={16} className="mx-auto mb-2 text-[#B18A00]" />
              <p className="text-[10px] font-bold text-natural-sub uppercase tracking-widest">Comp.</p>
              <p className="text-xl font-serif font-bold text-natural-text mt-1">{Math.round(stats.completionRate)}%</p>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[32px] border border-natural-border shadow-sm">
            <h3 className="text-[10px] font-bold text-natural-sub mb-8 uppercase tracking-[0.25em]">Learning Trajectory</h3>
            <Charts data={chartData} type="line" dataKey="score" categoryKey="name" color="#5A634E" height={200} />
          </div>

          <section>
            <h3 className="text-xs font-bold text-natural-sub mb-4 uppercase tracking-[0.25em] ml-1">Assessment History</h3>
            <div className="space-y-4">
              {activities.slice().reverse().map(activity => (
                <div key={activity.id} className="bg-white p-5 rounded-[28px] border border-natural-border shadow-sm flex items-center justify-between group hover:border-natural-accent transition-all">
                  <div className="flex flex-col">
                    <p className="font-serif font-bold text-natural-text tracking-tight">{activity.lessonName}</p>
                    <p className="text-[10px] text-natural-sub uppercase font-bold tracking-wider mt-1">
                      {activity.date instanceof Date ? activity.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : (activity.date as any).toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div className={`px-4 py-1.5 rounded-full font-bold text-xs shadow-sm ${activity.attendance === 'present' ? 'bg-[#ECF1E9] text-[#5A634E]' : 'bg-[#FFF0F0] text-[#C53030]'}`}>
                    {activity.attendance === 'present' ? `${activity.score}%` : 'Absent'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-[40px] border border-dashed border-natural-border">
          <div className="w-20 h-20 bg-natural-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <BookCheck size={32} className="text-natural-sub" />
          </div>
          <p className="text-natural-accent font-serif font-bold text-lg px-6">No Records Discovered</p>
          <p className="text-xs text-natural-sub mt-2 font-medium px-8">Start recording activities for {selectedStudent?.name} to generate this report.</p>
        </div>
      )}
    </div>
  );
}
