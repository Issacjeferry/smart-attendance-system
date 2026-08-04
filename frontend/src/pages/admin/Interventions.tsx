import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BellRing, CheckCircle2, Filter, HeartHandshake, Loader2, Search, ShieldAlert } from 'lucide-react';
import { interventionService } from '../../services/interventionService';
import type { InterventionCommandCenter, StudentRisk } from '../../types';

const levelStyle = {
  CRITICAL: 'bg-red-100 text-red-700 border-red-200',
  HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
  WATCH: 'bg-amber-100 text-amber-700 border-amber-200',
  ON_TRACK: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export default function Interventions() {
  const [data, setData] = useState<InterventionCommandCenter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('ALL');
  const [notifying, setNotifying] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      setError('');
      const response = await interventionService.getCommandCenter();
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyse student risk');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const students = useMemo(() => (data?.students ?? []).filter((student) => {
    const matchesLevel = level === 'ALL' || student.riskLevel === level;
    const text = `${student.name} ${student.rollNumber ?? ''} ${student.department ?? ''}`.toLowerCase();
    return matchesLevel && text.includes(query.toLowerCase());
  }), [data, level, query]);

  const sendSupportAlert = async (student: StudentRisk) => {
    try {
      setNotifying(student.studentId);
      setError('');
      const response = await interventionService.notifyStudent(student.studentId);
      setMessage(response.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send support alert');
    } finally {
      setNotifying(null);
    }
  };

  if (loading) return <div className="h-72 flex items-center justify-center text-purple-700"><Loader2 className="animate-spin mr-3" /> Analysing academic signals...</div>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-purple-950 to-indigo-900 p-7 text-white overflow-hidden relative">
        <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-purple-500/20 blur-2xl" />
        <div className="relative max-w-3xl">
          <div className="flex items-center gap-2 text-purple-200 text-sm font-medium"><HeartHandshake size={18} /> STUDENT SUCCESS INTELLIGENCE</div>
          <h1 className="text-3xl font-bold mt-3">Early-Warning Command Center</h1>
          <p className="text-purple-100/80 mt-2">Turns attendance and assessment data into explainable risk, ranked priorities, and immediate support actions.</p>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700 flex items-center gap-2"><CheckCircle2 size={18} />{message}</div>}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          ['Analysed', data?.studentsAnalysed ?? 0, 'text-slate-700'],
          ['Critical', data?.criticalCount ?? 0, 'text-red-600'],
          ['High risk', data?.highRiskCount ?? 0, 'text-orange-600'],
          ['Watch', data?.watchCount ?? 0, 'text-amber-600'],
          ['On track', data?.onTrackCount ?? 0, 'text-emerald-600'],
        ].map(([label, value, colour]) => <div key={String(label)} className="card"><p className="text-xs uppercase tracking-wide text-gray-500">{label}</p><p className={`text-3xl font-bold mt-1 ${colour}`}>{value}</p></div>)}
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-5">
          <div><h2 className="text-xl font-semibold text-gray-900">Intervention queue</h2><p className="text-sm text-gray-500">Highest-risk students are shown first. Every score includes its reasons.</p></div>
          <div className="flex gap-2">
            <label className="relative"><Search className="absolute left-3 top-2.5 text-gray-400" size={17}/><input value={query} onChange={e => setQuery(e.target.value)} className="pl-9 pr-3 py-2 border rounded-lg text-sm" placeholder="Search student" /></label>
            <label className="relative"><Filter className="absolute left-3 top-2.5 text-gray-400" size={17}/><select value={level} onChange={e => setLevel(e.target.value)} className="pl-9 pr-8 py-2 border rounded-lg text-sm bg-white"><option value="ALL">All levels</option><option>CRITICAL</option><option>HIGH</option><option>WATCH</option><option>ON_TRACK</option></select></label>
          </div>
        </div>

        <div className="space-y-4">
          {students.map(student => (
            <article key={student.studentId} className="border border-gray-200 rounded-xl p-5 hover:border-purple-200 hover:shadow-sm transition-all">
              <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-gray-900 text-lg">{student.name}</h3><span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${levelStyle[student.riskLevel]}`}>{student.riskLevel.replace('_', ' ')}</span><span className="text-sm text-gray-500">Risk {student.riskScore}/100</span></div>
                  <p className="text-sm text-gray-500 mt-1">{student.rollNumber ?? 'No roll number'} · {student.department ?? 'Department unassigned'} · Year {student.year ?? '—'}, Semester {student.semester ?? '—'}</p>
                  <div className="grid sm:grid-cols-2 gap-3 mt-4">
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Attendance signal</p><p className="font-bold text-lg">{student.attendancePercentage.toFixed(1)}%</p><p className="text-xs text-gray-400">{student.attendanceRecords} records</p></div>
                    <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-500">Assessment signal</p><p className="font-bold text-lg">{student.marksPercentage.toFixed(1)}%</p><p className="text-xs text-gray-400">{student.assessments} assessments</p></div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
                    <div><p className="font-medium text-gray-700 flex items-center gap-1"><ShieldAlert size={15}/> Why flagged</p><ul className="mt-2 space-y-1 text-gray-600">{student.riskFactors.map(item => <li key={item}>• {item}</li>)}</ul></div>
                    <div><p className="font-medium text-gray-700 flex items-center gap-1"><AlertTriangle size={15}/> Recommended next step</p><ul className="mt-2 space-y-1 text-gray-600">{student.recommendedActions.map(item => <li key={item}>• {item}</li>)}</ul></div>
                  </div>
                </div>
                <button disabled={notifying === student.studentId || student.riskLevel === 'ON_TRACK'} onClick={() => sendSupportAlert(student)} className="btn-primary whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"><BellRing size={17}/>{notifying === student.studentId ? 'Sending...' : 'Send support alert'}</button>
              </div>
            </article>
          ))}
          {!students.length && <div className="text-center py-12 text-gray-500">No students match this view.</div>}
        </div>
      </div>
    </div>
  );
}
