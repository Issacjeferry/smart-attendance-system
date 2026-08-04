import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CalendarCheck, CheckCircle2, Loader2, Target, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { attendanceService } from '../../services/attendanceService';
import type { AttendanceSummary } from '../../types';

export default function RecoveryPlanner() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<AttendanceSummary[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [futureAttends, setFutureAttends] = useState(0);
  const [futureMisses, setFutureMisses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) return;
    attendanceService.getAttendanceSummary(user.id).then(response => {
      setSubjects(response.data); setSelectedId(String(response.data[0]?.subjectId ?? ''));
    }).catch(err => setError(err instanceof Error ? err.message : 'Could not load recovery data')).finally(() => setLoading(false));
  }, [user?.id]);

  const selected = subjects.find(subject => String(subject.subjectId) === selectedId);
  const simulation = useMemo(() => {
    if (!selected) return null;
    const projectedTotal = selected.totalClasses + futureAttends + futureMisses;
    const projectedAttended = selected.attended + futureAttends;
    const percentage = projectedTotal ? projectedAttended * 100 / projectedTotal : 0;
    const required = Math.max(Math.ceil((0.75 * projectedTotal - projectedAttended) / 0.25), 0);
    const safeMisses = Math.max(Math.floor((projectedAttended - 0.75 * projectedTotal) / 0.75), 0);
    return { percentage, required, safeMisses, projectedTotal, projectedAttended };
  }, [selected, futureAttends, futureMisses]);

  if (loading) return <div className="h-72 flex justify-center items-center"><Loader2 className="animate-spin text-primary-600"/></div>;
  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-emerald-950 to-teal-800 text-white p-7"><div className="flex items-center gap-2 text-emerald-200 text-sm font-medium"><Target size={18}/>PERSONAL RECOVERY PLAN</div><h1 className="text-3xl font-bold mt-3">Attendance What-if Simulator</h1><p className="text-emerald-100/80 mt-2">Plan future classes before an absence becomes an academic risk.</p></div>
    {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">{error}</div>}
    <div className="grid lg:grid-cols-3 gap-6">
      <section className="card lg:col-span-1 space-y-4"><h2 className="font-semibold text-lg">Build scenario</h2><label><span className="block text-sm font-medium mb-2">Subject</span><select value={selectedId} onChange={e=>setSelectedId(e.target.value)} className="w-full px-3 py-2.5 border rounded-lg bg-white">{subjects.map(subject=><option key={subject.subjectId} value={subject.subjectId}>{subject.subjectCode} — {subject.subjectName}</option>)}</select></label><label><span className="block text-sm font-medium mb-2">Classes I will attend</span><input type="number" min="0" max="100" value={futureAttends} onChange={e=>setFutureAttends(Math.max(0,Number(e.target.value)))} className="w-full px-3 py-2 border rounded-lg"/></label><label><span className="block text-sm font-medium mb-2">Classes I may miss</span><input type="number" min="0" max="100" value={futureMisses} onChange={e=>setFutureMisses(Math.max(0,Number(e.target.value)))} className="w-full px-3 py-2 border rounded-lg"/></label><button onClick={()=>{setFutureAttends(0);setFutureMisses(0)}} className="btn-secondary w-full">Reset scenario</button></section>
      <section className="card lg:col-span-2">{selected&&simulation?<><div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"><div><p className="text-sm text-gray-500">Projected attendance</p><p className={`text-5xl font-bold mt-1 ${simulation.percentage>=75?'text-emerald-600':simulation.percentage>=60?'text-amber-600':'text-red-600'}`}>{simulation.percentage.toFixed(1)}%</p><p className="text-sm text-gray-500 mt-2">{simulation.projectedAttended} attended out of {simulation.projectedTotal} classes</p></div><div className={`px-4 py-3 rounded-xl ${simulation.percentage>=75?'bg-emerald-50 text-emerald-700':'bg-amber-50 text-amber-700'}`}>{simulation.percentage>=75?<CheckCircle2/>:<AlertTriangle/>}</div></div><div className="h-3 bg-gray-100 rounded-full overflow-hidden mt-6"><div className={`h-full ${simulation.percentage>=75?'bg-emerald-500':'bg-amber-500'}`} style={{width:`${Math.min(simulation.percentage,100)}%`}}/></div><div className="grid sm:grid-cols-2 gap-4 mt-6"><div className="p-4 bg-gray-50 rounded-xl"><CalendarCheck className="text-primary-600" size={20}/><p className="text-sm text-gray-500 mt-2">Recovery requirement</p><p className="font-semibold mt-1">{simulation.required>0?`Attend the next ${simulation.required} classes`: 'No recovery classes required'}</p></div><div className="p-4 bg-gray-50 rounded-xl"><TrendingUp className="text-emerald-600" size={20}/><p className="text-sm text-gray-500 mt-2">Safe absence allowance</p><p className="font-semibold mt-1">{simulation.safeMisses>0?`${simulation.safeMisses} class${simulation.safeMisses===1?'':'es'}`:'No additional safe absences'}</p></div></div><div className="mt-6 border-t pt-5"><h3 className="font-semibold">Recommended weekly plan</h3><ul className="mt-3 space-y-2 text-sm text-gray-600"><li>• Prioritize this subject until the projection remains above 75%.</li><li>• Re-run the simulator before planning leave.</li><li>• If recovery requires more than 5 consecutive classes, contact your faculty mentor.</li></ul></div></>:<p className="text-center text-gray-500 py-12">No attendance subjects are available.</p>}</section>
    </div>
    <section className="card"><h2 className="text-lg font-semibold">All-subject recovery priorities</h2><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">{[...subjects].sort((a,b)=>a.percentage-b.percentage).map(subject=><button key={subject.subjectId} onClick={()=>setSelectedId(String(subject.subjectId))} className="text-left border rounded-xl p-4 hover:border-primary-400"><div className="flex justify-between"><span className="font-medium">{subject.subjectCode}</span><span className={subject.percentage>=75?'text-emerald-600':'text-red-600'}>{subject.percentage.toFixed(1)}%</span></div><p className="text-xs text-gray-500 mt-1">{subject.subjectName}</p></button>)}</div></section>
  </div>;
}
