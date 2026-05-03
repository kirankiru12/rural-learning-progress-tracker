import { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, where, Timestamp, writeBatch } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Student, Activity, DashboardView } from '../types';
import { DashboardCard } from '../components/DashboardCard';
import { Charts } from '../components/Charts';
import { Users, BookOpen, TrendingUp, CheckCircle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [view, setView] = useState<DashboardView>('teacher');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [studentActivities, setStudentActivities] = useState<Activity[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setAuthReady(true);
      setIsAdminUser(user?.email === 'kirankumarg2225@gmail.com');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const studentSnap = await getDocs(collection(db, 'students'));
        const activitySnap = await getDocs(collection(db, 'activities'));
        
        const studentData = studentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
        const activityData = activitySnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Activity));
        
        setStudents(studentData);
        setActivities(activityData);
        if (studentData.length > 0) setSelectedStudentId(studentData[0].id!);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (view === 'student' && selectedStudentId) {
      const filtered = activities.filter(a => a.studentId === selectedStudentId);
      setStudentActivities(filtered);
    }
  }, [view, selectedStudentId, activities]);

  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = activities.filter(a => {
    const d = a.date instanceof Timestamp ? a.date.toDate() : (a.date instanceof Date ? a.date : new Date(a.date));
    return d.toISOString().split('T')[0] === today && a.attendance === 'present';
  }).length;

  const avgScore = activities.length > 0 
    ? activities.reduce((acc, curr) => acc + (curr.score || 0), 0) / activities.length 
    : 0;

  // Student specific stats
  const studentStats = (() => {
    if (studentActivities.length === 0) return null;
    const present = studentActivities.filter(a => a.attendance === 'present');
    const avg = present.length > 0 ? present.reduce((acc, curr) => acc + curr.score, 0) / present.length : 0;
    const atten = (present.length / studentActivities.length) * 100;
    return { avg, atten };
  })();

  // Process data for charts
  const classPerformance = Array.from(new Set(students.map(s => s.class))).map(className => {
    const studentIdsInClass = students.filter(s => s.class === className).map(s => s.id);
    const activitiesInClass = activities.filter(a => studentIdsInClass.includes(a.studentId));
    const avg = activitiesInClass.length > 0 
      ? activitiesInClass.reduce((acc, curr) => acc + curr.score, 0) / activitiesInClass.length 
      : 0;
    return { name: `Class ${className}`, score: Math.round(avg) };
  });

  const weeklyTrend = activities
    .sort((a, b) => {
      const da = a.date instanceof Timestamp ? a.date.toMillis() : new Date(a.date).getTime();
      const db = b.date instanceof Timestamp ? b.date.toMillis() : new Date(b.date).getTime();
      return da - db;
    })
    .reduce((acc: any[], curr) => {
      const date = curr.date instanceof Timestamp ? curr.date.toDate().toLocaleDateString() : new Date(curr.date).toLocaleDateString();
      const existing = acc.find(item => item.name === date);
      if (existing) {
        existing.score = (existing.score + curr.score) / 2;
      } else {
        acc.push({ name: date, score: curr.score });
      }
      return acc;
    }, [])
    .slice(-7);

  const studentTrend = studentActivities.map(a => ({
    name: a.date instanceof Timestamp ? a.date.toDate().toLocaleDateString() : new Date(a.date).toLocaleDateString(),
    score: a.score
  })).slice(-5);

  const handleFirestoreError = (error: any, operationType: string, path: string | null) => {
    let message = error.message || String(error);
    if (error.code === 'permission-denied') {
      message = "Access denied. You don't have permission to perform this action.";
    }
    
    const errInfo = {
      error: message,
      code: error.code,
      auth: !!auth.currentUser,
      uid: auth.currentUser?.uid,
      operationType,
      path
    };
    console.error('Firestore Error Detailed: ', errInfo);
    return new Error(JSON.stringify(errInfo));
  };

  const clearAllData = async () => {
    console.log('Initiating wipe of all data records');
    if (!window.confirm('CRITICAL: This will permanently delete ALL students and ALL activity records from the database. Are you sure?')) return;
    
    setLoading(true);
    try {
      console.log('Fetching all students and activities...');
      const [studentSnap, activitySnap] = await Promise.all([
        getDocs(collection(db, 'students')),
        getDocs(collection(db, 'activities'))
      ]).catch(e => { throw handleFirestoreError(e, 'get_all', 'students/activities'); });
      
      const totalDocs = studentSnap.size + activitySnap.size;
      if (totalDocs === 0) {
        alert("The database is already empty. No records to delete.");
        setLoading(false);
        return;
      }

      console.log(`Starting wipe of ${totalDocs} documents...`);
      
      const deleteCollection = async (snap: any, collectionName: string) => {
        let deleted = 0;
        const docs = snap.docs;
        
        // Chunk sizes for Firestore batches
        const CHUNK_SIZE = 450; 
        for (let i = 0; i < docs.length; i += CHUNK_SIZE) {
          const batch = writeBatch(db);
          const chunk = docs.slice(i, i + CHUNK_SIZE);
          
          chunk.forEach((d: any) => {
            batch.delete(doc(db, collectionName, d.id));
          });
          
          await batch.commit().catch(e => { throw handleFirestoreError(e, 'batch_delete', collectionName); });
          deleted += chunk.length;
          console.log(`Deleted batch of ${chunk.length} from ${collectionName}`);
        }
        return deleted;
      };

      const deletedStudents = await deleteCollection(studentSnap, 'students');
      const deletedActivities = await deleteCollection(activitySnap, 'activities');
      
      alert(`Success! Successfully cleared ${deletedStudents} Student records and ${deletedActivities} Activity records.`);
      window.location.reload();
    } catch (err: any) {
      console.error("Wipe operation failed:", err);
      let displayError = "An unexpected error occurred.";
      try {
        const details = JSON.parse(err.message);
        displayError = details.error;
      } catch {
        displayError = err.message || String(err);
      }
      alert(`Wipe Failed: ${displayError}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-natural-accent"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex bg-natural-muted p-1 rounded-2xl">
        <button 
          onClick={() => setView('teacher')}
          className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'teacher' ? 'bg-white text-natural-accent shadow-sm' : 'text-natural-sub'}`}
        >
          Teacher
        </button>
        <button 
          onClick={() => setView('admin')}
          className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'admin' ? 'bg-white text-natural-accent shadow-sm' : 'text-natural-sub'}`}
        >
          Admin
        </button>
        <button 
          onClick={() => setView('student')}
          className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'student' ? 'bg-white text-natural-accent shadow-sm' : 'text-natural-sub'}`}
        >
          Student
        </button>
      </div>

      {students.length === 0 && (
        <div className="bg-[#FFF0F0] border border-[#F0E5E5] p-8 rounded-[32px] text-center space-y-4">
          <p className="text-rose-800 font-serif font-bold text-lg">No Students Found</p>
          <p className="text-natural-sub text-sm">Your database is currently empty. Start by adding your first student.</p>
          <Link 
            to="/students"
            className="inline-block bg-natural-accent text-white px-8 py-3 rounded-2xl font-bold active:scale-95 transition-transform"
          >
            Go to Students
          </Link>
        </div>
      )}

      {view === 'teacher' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <DashboardCard 
              title="Total Students" 
              value={students.length} 
              icon={Users} 
              color="emerald" 
            />
            <DashboardCard 
              title="Present Today" 
              value={todayAttendance} 
              icon={CheckCircle} 
              color="blue" 
              description={`Out of ${students.length}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Link to="/students" className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm flex flex-col items-center gap-3 hover:bg-[#F7F7F2] transition-colors">
              <div className="w-12 h-12 rounded-full bg-natural-muted flex items-center justify-center text-natural-accent">
                <Plus size={24} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">Add Student</span>
            </Link>
            <Link to="/add-activity" className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm flex flex-col items-center gap-3 hover:bg-[#F7F7F2] transition-colors">
              <div className="w-12 h-12 rounded-full bg-natural-muted flex items-center justify-center text-natural-accent">
                <BookOpen size={24} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">New Activity</span>
            </Link>
          </div>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-serif font-bold">Recent Students</h2>
              <Link to="/students" className="text-[10px] text-natural-accent font-bold uppercase underline underline-offset-4 tracking-widest">View All</Link>
            </div>
            <div className="space-y-3">
              {students.slice(0, 3).map(student => (
                <div key={student.id} className="bg-white p-4 rounded-3xl border border-natural-border shadow-sm flex items-center justify-between group hover:border-natural-accent transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-natural-muted flex items-center justify-center font-bold text-xs text-natural-accent">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-serif font-bold text-sm tracking-tight">{student.name}</p>
                      <p className="text-[10px] text-natural-sub uppercase font-bold">Class {student.class}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-[#ECF1E9] text-[#5A634E] px-2 py-1 rounded-full">{student.studentId}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : view === 'admin' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <DashboardCard 
              title="Global Average Score" 
              value={`${Math.round(avgScore)}%`} 
              icon={TrendingUp} 
              color="amber" 
            />
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm">
            <h3 className="text-[10px] font-bold text-natural-sub mb-6 uppercase tracking-[0.2em]">Class-wise Performance</h3>
            <Charts data={classPerformance} type="bar" dataKey="score" categoryKey="name" color="#5A634E" />
          </div>

          <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm">
            <h3 className="text-[10px] font-bold text-natural-sub mb-6 uppercase tracking-[0.2em]">Weekly Learning Trend</h3>
            <Charts data={weeklyTrend} type="line" dataKey="score" categoryKey="name" color="#5A634E" />
          </div>

          {authReady && isAdminUser ? (
            <div className="pt-6">
              <button 
                onClick={() => {
                  console.log('Wipe button clicked');
                  clearAllData();
                }}
                disabled={loading}
                className="w-full py-4 border-2 border-rose-100 text-rose-600 rounded-3xl font-bold text-xs uppercase tracking-widest hover:bg-rose-50 transition-colors disabled:opacity-50"
              >
                {loading ? 'Performing Wipe...' : 'Wipe All Data Records'}
              </button>
              <p className="text-[10px] text-center text-natural-sub mt-4 font-medium uppercase tracking-wider">
                Authorized Admin: {auth.currentUser?.email}
              </p>
            </div>
          ) : authReady && !isAdminUser ? (
            <div className="pt-6 p-6 bg-natural-muted rounded-[32px] border border-natural-border text-center">
              <p className="text-xs text-natural-sub font-medium">
                Admin view is restricted. Some operations require elevated privileges.
              </p>
            </div>
          ) : (
            <div className="pt-6 flex justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-natural-accent"></div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
           <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm">
            <label className="text-[10px] font-bold text-natural-sub mb-2 uppercase tracking-[0.25em] block">Identify Yourself</label>
            <select 
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full p-2 bg-transparent border-none font-serif font-bold text-xl text-natural-accent outline-none focus:ring-0 cursor-pointer"
            >
              <option value="">Select Student</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.studentId})</option>
              ))}
            </select>
          </div>

          {studentStats ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <DashboardCard 
                  title="Your Average" 
                  value={`${Math.round(studentStats.avg)}%`} 
                  icon={TrendingUp} 
                  color="emerald" 
                />
                <DashboardCard 
                  title="Attendance" 
                  value={`${Math.round(studentStats.atten)}%`} 
                  icon={CheckCircle} 
                  color="blue" 
                />
              </div>

              <div className="bg-white p-6 rounded-[32px] border border-natural-border shadow-sm">
                <h3 className="text-[10px] font-bold text-natural-sub mb-6 uppercase tracking-[0.2em]">Your Recent Scores</h3>
                <Charts data={studentTrend} type="line" dataKey="score" categoryKey="name" color="#5A634E" height={200} />
              </div>

              <Link to="/reports" className="block text-center py-4 bg-natural-accent text-white rounded-2xl font-bold shadow-lg active:scale-95 transition-transform">
                View Full Detailed Report
              </Link>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-[32px] border border-dashed border-natural-border">
              <p className="text-natural-sub font-medium">Please select a student to see dashboard stats.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
