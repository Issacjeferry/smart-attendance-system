import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, Clock3, Loader2, Search, UserX } from 'lucide-react';
import { subjectService } from '../../services/subjectService';
import { attendanceService } from '../../services/attendanceService';
import type { AttendanceRecord, Subject } from '../../types';

export default function AttendanceControl() {
  const today = new Date().toISOString().slice(0, 10);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(today);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    subjectService.getAllSubjects().then(response => setSubjects(response.data))
      .catch(err => setError(err instanceof Error ? err.message : 'Could not load subjects'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!subjectId) { setRecords([]); return; }
    setLoading(true);
    setError('');
    attendanceService.getAttendanceBySubject(subjectId, date, date)
      .then(response => setRecords(response.data))
      .catch(err => setError(err instanceof Error ? err.message : 'Could not load attendance'))
      .finally(() => setLoading(false));
  }, [subjectId, date]);

  const visible = useMemo(() => records.filter(record =>
    `${record.studentName} ${record.rollNumber ?? ''}`.toLowerCase().includes(query.toLowerCase())), [records, query]);
  const count = (status: AttendanceRecord['status']) => records.filter(record => record.status === status).length;
  const statusCards = [
    { label: 'Present', value: count('PRESENT'), icon: CheckCircle2, colour: 'text-emerald-600' },
    { label: 'Absent', value: count('ABSENT'), icon: UserX, colour: 'text-red-600' },
    { label: 'Late', value: count('LATE'), icon: Clock3, colour: 'text-amber-600' },
    { label: 'Excused', value: count('EXCUSED'), icon: CalendarDays, colour: 'text-blue-600' },
  ];

  return <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-bold text-gray-900">Attendance Control Center</h1>
      <p className="text-gray-600 mt-2">Inspect a precise subject and date without scrolling through historical records.</p>
    </div>
    {error && <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex gap-2"><AlertCircle size={20}/>{error}</div>}
    <div className="card grid md:grid-cols-3 gap-4 items-end">
      <label><span className="block text-sm font-medium mb-2">Subject</span><select value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg bg-white"><option value="">Select a subject</option>{subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select></label>
      <label><span className="block text-sm font-medium mb-2">Attendance date</span><input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-2 border rounded-lg" /></label>
      <label className="relative"><span className="block text-sm font-medium mb-2">Find student</span><Search size={17} className="absolute left-3 bottom-3 text-gray-400"/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or roll number" className="w-full pl-9 pr-4 py-2.5 border rounded-lg" /></label>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statusCards.map(card => { const StatusIcon = card.icon; return <div key={card.label} className="card flex items-center gap-3"><StatusIcon className={card.colour}/><div><p className="text-sm text-gray-500">{card.label}</p><p className="text-2xl font-bold">{card.value}</p></div></div>; })}
    </div>
    <div className="card">
      {loading ? <div className="py-14 flex justify-center"><Loader2 className="animate-spin text-purple-600"/></div> : !subjectId ? <div className="py-14 text-center text-gray-500">Select a subject and date to inspect attendance.</div> : visible.length === 0 ? <div className="py-14 text-center text-gray-500">No attendance was submitted for this selection.</div> : <div className="overflow-x-auto"><table className="min-w-full divide-y"><thead className="bg-gray-50"><tr><th className="px-5 py-3 text-left text-xs uppercase text-gray-500">Student</th><th className="px-5 py-3 text-left text-xs uppercase text-gray-500">Roll number</th><th className="px-5 py-3 text-left text-xs uppercase text-gray-500">Status</th><th className="px-5 py-3 text-left text-xs uppercase text-gray-500">Marked by</th><th className="px-5 py-3 text-left text-xs uppercase text-gray-500">Remarks</th></tr></thead><tbody className="divide-y">{visible.map(record => <tr key={record.id}><td className="px-5 py-4 font-medium">{record.studentName}</td><td className="px-5 py-4 text-sm">{record.rollNumber ?? '—'}</td><td className="px-5 py-4"><span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100">{record.status}</span></td><td className="px-5 py-4 text-sm">{record.markedByName ?? '—'}</td><td className="px-5 py-4 text-sm text-gray-500">{record.remarks || '—'}</td></tr>)}</tbody></table></div>}
    </div>
  </div>;
}
