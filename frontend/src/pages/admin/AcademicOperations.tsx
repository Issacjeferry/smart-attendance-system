import { useCallback, useEffect, useState } from 'react';
import { CalendarRange, Check, Clock, Loader2, Plus, School, X } from 'lucide-react';
import { academicOperationsService, type AcademicTerm, type AttendanceCorrection, type TimetableEntry } from '../../services/academicOperationsService';
import { subjectService } from '../../services/subjectService';
import type { Subject } from '../../types';

export default function AcademicOperations() {
  const [terms, setTerms] = useState<AcademicTerm[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [corrections, setCorrections] = useState<AttendanceCorrection[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [term, setTerm] = useState({ name: '', startDate: '', endDate: '', active: true });
  const [slot, setSlot] = useState({ subjectId: '', dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '10:00', room: '', section: '' });

  const load = useCallback(async () => {
    try {
      setError('');
      const [termRes, timetableRes, correctionRes, subjectRes] = await Promise.all([
        academicOperationsService.getTerms(), academicOperationsService.getTimetable(), academicOperationsService.getCorrections(), subjectService.getAllSubjects(),
      ]);
      setTerms(termRes.data); setTimetable(timetableRes.data); setCorrections(correctionRes.data); setSubjects(subjectRes.data);
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not load academic operations'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const createTerm = async () => {
    if (!term.name || !term.startDate || !term.endDate) return;
    try { await academicOperationsService.createTerm(term); setTerm({ name: '', startDate: '', endDate: '', active: true }); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not create term'); }
  };
  const createSlot = async () => {
    if (!slot.subjectId) return;
    try { await academicOperationsService.createTimetable({ ...slot, subjectId: Number(slot.subjectId) }); setSlot(current => ({ ...current, subjectId: '', room: '', section: '' })); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not create timetable slot'); }
  };
  const review = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    try { await academicOperationsService.reviewCorrection(id, status, status === 'APPROVED' ? 'Verified and approved by administration' : 'Rejected after administrative review'); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not review correction'); }
  };

  if (loading) return <div className="h-72 flex items-center justify-center"><Loader2 className="animate-spin text-purple-600" /></div>;
  return <div className="space-y-6">
    <div><h1 className="text-3xl font-bold text-gray-900">Academic Operations</h1><p className="text-gray-600 mt-2">Manage terms, timetable slots, and attendance correction approvals.</p></div>
    {error && <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-700">{error}</div>}
    <div className="grid lg:grid-cols-2 gap-6">
      <section className="card">
        <h2 className="text-lg font-semibold flex items-center gap-2"><CalendarRange size={20} className="text-purple-600"/> Academic terms</h2>
        <div className="grid sm:grid-cols-2 gap-3 mt-4"><input value={term.name} onChange={e=>setTerm({...term,name:e.target.value})} placeholder="Term name" className="px-3 py-2 border rounded-lg sm:col-span-2"/><input type="date" value={term.startDate} onChange={e=>setTerm({...term,startDate:e.target.value})} className="px-3 py-2 border rounded-lg"/><input type="date" value={term.endDate} onChange={e=>setTerm({...term,endDate:e.target.value})} className="px-3 py-2 border rounded-lg"/><button onClick={createTerm} className="btn-primary sm:col-span-2 flex justify-center items-center gap-2"><Plus size={17}/>Create term</button></div>
        <div className="mt-4 space-y-2">{terms.map(item=><div key={item.id} className="p-3 border rounded-lg flex justify-between"><div><p className="font-medium">{item.name}</p><p className="text-xs text-gray-500">{item.startDate} — {item.endDate}</p></div>{item.active&&<span className="text-xs bg-emerald-100 text-emerald-700 h-fit px-2 py-1 rounded-full">Active</span>}</div>)}{terms.length===0&&<p className="text-sm text-gray-500 py-3">No academic term configured yet.</p>}</div>
      </section>
      <section className="card">
        <h2 className="text-lg font-semibold flex items-center gap-2"><Clock size={20} className="text-purple-600"/> Timetable builder</h2>
        <div className="grid sm:grid-cols-2 gap-3 mt-4"><select value={slot.subjectId} onChange={e=>setSlot({...slot,subjectId:e.target.value})} className="px-3 py-2 border rounded-lg sm:col-span-2 bg-white"><option value="">Select subject</option>{subjects.map(subject=><option key={subject.id} value={subject.id}>{subject.code} — {subject.name}</option>)}</select><select value={slot.dayOfWeek} onChange={e=>setSlot({...slot,dayOfWeek:e.target.value})} className="px-3 py-2 border rounded-lg bg-white">{['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'].map(day=><option key={day}>{day}</option>)}</select><input value={slot.room} onChange={e=>setSlot({...slot,room:e.target.value})} placeholder="Room" className="px-3 py-2 border rounded-lg"/><input type="time" value={slot.startTime} onChange={e=>setSlot({...slot,startTime:e.target.value})} className="px-3 py-2 border rounded-lg"/><input type="time" value={slot.endTime} onChange={e=>setSlot({...slot,endTime:e.target.value})} className="px-3 py-2 border rounded-lg"/><input value={slot.section} onChange={e=>setSlot({...slot,section:e.target.value})} placeholder="Section" className="px-3 py-2 border rounded-lg"/><button onClick={createSlot} className="btn-primary flex justify-center items-center gap-2"><Plus size={17}/>Add slot</button></div>
      </section>
    </div>
    <section className="card"><h2 className="text-lg font-semibold flex items-center gap-2"><School size={20} className="text-purple-600"/> Weekly timetable</h2><div className="overflow-x-auto mt-4"><table className="min-w-full divide-y"><thead className="bg-gray-50"><tr>{['Day','Time','Subject','Faculty','Room','Section'].map(label=><th key={label} className="px-4 py-3 text-left text-xs uppercase text-gray-500">{label}</th>)}</tr></thead><tbody className="divide-y">{timetable.map(item=><tr key={item.id}><td className="px-4 py-3 font-medium">{item.dayOfWeek}</td><td className="px-4 py-3 text-sm">{item.startTime}–{item.endTime}</td><td className="px-4 py-3 text-sm">{item.subject.code}</td><td className="px-4 py-3 text-sm">{item.faculty.name}</td><td className="px-4 py-3 text-sm">{item.room||'—'}</td><td className="px-4 py-3 text-sm">{item.section||'—'}</td></tr>)}</tbody></table>{timetable.length===0&&<p className="text-center py-8 text-gray-500">No timetable slots configured.</p>}</div></section>
    <section className="card"><h2 className="text-lg font-semibold">Pending attendance corrections <span className="ml-2 text-sm bg-amber-100 text-amber-700 px-2 py-1 rounded-full">{corrections.length}</span></h2><div className="space-y-3 mt-4">{corrections.map(item=><div key={item.id} className="border rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4"><div className="flex-1"><p className="font-medium">{item.attendance.student.name} · {item.attendance.subject.code}</p><p className="text-sm text-gray-500">{item.attendance.date}: {item.attendance.status} → <strong>{item.requestedStatus}</strong></p><p className="text-sm mt-2">{item.reason}</p></div><div className="flex gap-2"><button onClick={()=>review(item.id,'APPROVED')} className="px-3 py-2 rounded-lg bg-emerald-100 text-emerald-700 flex gap-1"><Check size={16}/>Approve</button><button onClick={()=>review(item.id,'REJECTED')} className="px-3 py-2 rounded-lg bg-red-100 text-red-700 flex gap-1"><X size={16}/>Reject</button></div></div>)}{corrections.length===0&&<p className="text-center py-8 text-gray-500">No pending correction requests.</p>}</div></section>
  </div>;
}
