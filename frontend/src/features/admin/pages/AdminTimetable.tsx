import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardContent, PageHeader, Table, TableBody, TableCell, TableContainer, TableEmptyState, TableHead, TableHeader, TableRow, Modal } from '@/components/common';
import { adminApi, type AdminBatchItem, type AdminSemesterItem, type AdminTimetableItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const emptyForm = { batchId: '', semesterId: '', subjectId: '', facultyId: '', dayOfWeek: 'MONDAY', startTime: '09:00', endTime: '10:00', roomNumber: '' };

export default function AdminTimetable() {
  const { alert, confirm } = useDialog();
  const [items, setItems] = useState<AdminTimetableItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [teachers, setTeachers] = useState<Array<{ id: string; designation: string; user?: { firstName: string; lastName: string } }>>([]);
  const [form, setForm] = useState(emptyForm);
  const [filterBatch, setFilterBatch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    const [t, b, s, f, u] = await Promise.all([adminApi.getTimetables(), adminApi.getBatches(), adminApi.getSemesters(), adminApi.getTimetableSubjects(), adminApi.getTimetableTeachers()]);
    setItems(t.data || []); setBatches(b.data || []); setSemesters(s.data || []); setSubjects(f.data || []); setTeachers(u.data || []);
  };
  useEffect(() => { load().catch((e) => console.error('Failed to load timetable:', e)); }, []);
  const startEdit = (item?: AdminTimetableItem) => {
    setEditing(item?.id || null);
    setForm(item ? { batchId: item.batchId, semesterId: item.semesterId, subjectId: item.subjectId, facultyId: item.facultyId, dayOfWeek: item.dayOfWeek, startTime: item.startTime.slice(0, 5), endTime: item.endTime.slice(0, 5), roomNumber: item.roomNumber || '' } : { ...emptyForm, batchId: batches[0]?.id || '' });
    setOpen(true);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const payload = { ...form, roomNumber: form.roomNumber || null };
    try { if (editing) await adminApi.updateTimetable(editing, payload); else await adminApi.createTimetable(payload); setOpen(false); await load(); }
    catch (e: any) { await alert({ title: 'Save failed', message: e?.message || 'Could not save timetable entry.', variant: 'danger' }); }
    finally { setBusy(false); }
  };
  const remove = async (item: AdminTimetableItem) => {
    if (await confirm({ title: 'Delete timetable entry', message: 'Remove this scheduled session?', confirmText: 'Delete', cancelText: 'Cancel', variant: 'danger' })) { await adminApi.deleteTimetable(item.id); await load(); }
  };
  const field = (label: string, value: string, onChange: (v: string) => void, options: Array<{ value: string; label: string }>, required = true) => <label className="text-xs font-semibold text-zinc-900 dark:text-white" style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>{label}<select required={required} value={value} onChange={(e) => onChange(e.target.value)} className="rounded-md border border-zinc-200 bg-zinc-50 px-3 text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-white" style={{ width: '100%', height: '36px', boxSizing: 'border-box' }}>{!required && <option value="">None</option>}{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
  return <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0, boxSizing: 'border-box' }}>
    <PageHeader title="Timetable" badge={`${items.length} sessions`} actions={<Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => startEdit()}>Add Session</Button>} />
    <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300" style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: 'min(100%, 320px)', boxSizing: 'border-box' }}>Filter by batch<select value={filterBatch} onChange={(e) => setFilterBatch(e.target.value)} className="rounded-md border border-zinc-200 bg-zinc-50 px-3 text-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-white" style={{ width: '100%', height: '36px', boxSizing: 'border-box' }}><option value="">All batches</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
    <Card><CardContent noPadding><TableContainer><Table minWidth="850px"><TableHeader><TableRow isHeader><TableHead style={{ width: '130px' }}>Day & Time</TableHead><TableHead style={{ minWidth: '180px' }}>Batch / Semester</TableHead><TableHead style={{ minWidth: '180px' }}>Subject</TableHead><TableHead style={{ minWidth: '180px' }}>Teacher</TableHead><TableHead style={{ width: '100px' }}>Room</TableHead><TableHead align="right" style={{ width: '100px' }}>Actions</TableHead></TableRow></TableHeader><TableBody>{items.filter((i) => !filterBatch || i.batchId === filterBatch).length ? items.filter((i) => !filterBatch || i.batchId === filterBatch).map((i) => <TableRow key={i.id}><TableCell style={{ width: '130px' }}>{i.dayOfWeek.slice(0, 3)} {i.startTime.slice(0, 5)}–{i.endTime.slice(0, 5)}</TableCell><TableCell style={{ minWidth: '180px' }}>{i.batch?.name} · {i.semester?.name}</TableCell><TableCell style={{ minWidth: '180px' }}>{i.subject?.code} {i.subject?.name}</TableCell><TableCell style={{ minWidth: '180px' }}>{i.faculty?.user?.firstName} {i.faculty?.user?.lastName}</TableCell><TableCell style={{ width: '100px' }}>{i.roomNumber || 'TBA'}</TableCell><TableCell align="right" style={{ width: '100px' }}><div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}><Button variant="ghost" size="icon-sm" onClick={() => startEdit(i)}><Pencil size={14} /></Button><Button variant="ghost" size="icon-sm" onClick={() => remove(i)}><Trash2 size={14} /></Button></div></TableCell></TableRow>) : <TableEmptyState colSpan={6} title="No timetable sessions" />}</TableBody></Table></TableContainer></CardContent></Card>
    <Modal isOpen={open} onClose={() => setOpen(false)} title={editing ? 'Edit Session' : 'Add Session'}><form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0, boxSizing: 'border-box' }}>
      {field('Batch', form.batchId, (v) => setForm({ ...form, batchId: v, semesterId: '' }), batches.map((x) => ({ value: x.id, label: x.name })))}
      {field('Semester', form.semesterId, (v) => setForm({ ...form, semesterId: v }), semesters.filter((s) => !s.batchId || s.batchId === form.batchId).map((x) => ({ value: x.id, label: `${x.name} (${x.number})` })))}
      {field('Subject', form.subjectId, (v) => setForm({ ...form, subjectId: v }), subjects.map((x) => ({ value: x.id, label: `${x.code} · ${x.name}` })))}
      {field('Teacher', form.facultyId, (v) => setForm({ ...form, facultyId: v }), teachers.map((x) => ({ value: x.id, label: `${x.user?.firstName || ''} ${x.user?.lastName || ''} · ${x.designation}` })))}
      {field('Day', form.dayOfWeek, (v) => setForm({ ...form, dayOfWeek: v }), DAYS.map((x) => ({ value: x, label: x })))}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', minWidth: 0, boxSizing: 'border-box' }}><label className="text-xs" style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>Start<input required type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} style={{ height: '36px', padding: '6px 12px', boxSizing: 'border-box' }} /></label><label className="text-xs" style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>End<input required type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} style={{ height: '36px', padding: '6px 12px', boxSizing: 'border-box' }} /></label></div>
      <label className="text-xs" style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>Room<input value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} style={{ height: '36px', padding: '6px 12px', boxSizing: 'border-box' }} /></label><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save Session'}</Button>
    </form></Modal>
  </div>;
}
