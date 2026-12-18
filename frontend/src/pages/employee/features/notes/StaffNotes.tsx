import { NoteDownload } from '@/components/common/NoteDownload';
import { useEffect, useMemo, useState } from 'react';
import { Plus, Loader2, Pencil, Trash2, ChevronDown } from 'lucide-react';
import {
  Button,
  Select,
  Badge,
  Card,
  CardContent,
  PageHeader,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  Modal,
  Dropdown,
  Input,
  FormField,
  FormStack,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import {
  staffNotesApiByPortal,
  type StaffNoteClass,
  type NoteOptions,
  type StaffNoteItem,
} from './api';

export default function StaffNotes() {
  const { can, base, admin } = useStaffAccess();
  const staffNotesApi = staffNotesApiByPortal[base];
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const canWrite = can('notes:write');

  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<StaffNoteItem[]>([]);
  const [classes, setClasses] = useState<StaffNoteClass[]>([]);
  const [filterClassId, setFilterClassId] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ classId: '', title: '', body: '' });

  const [options, setOptions] = useState<NoteOptions>({ semesters: [], courses: [] });
  const [file, setFile] = useState<File | null>(null);
  const [semesterId, setSemesterId] = useState('');
  const [courseId, setCourseId] = useState('');
  const batchId = classes.find(c => c.id === form.classId)?.batchId;
  const terms = options.semesters.filter(t => t.batchId === batchId);
  const courses = options.courses.filter(c => (!c.batchId || c.batchId === batchId) &&
    (!c.semesterId || c.semesterId === semesterId));
  const attached = notes.find(n => n.id === editingId)?.fileName;
  const loadData = async () => {
    try {
      setLoading(true);
      const [nRes, cRes, opts] = await Promise.allSettled([
        staffNotesApi.list(),
        staffNotesApi.classes(),
        staffNotesApi.options(),
      ]);
      if (opts.status === 'fulfilled') setOptions(opts.value.data);
      if (nRes.status === 'fulfilled' && nRes.value.data) setNotes(nRes.value.data);
      if (cRes.status === 'fulfilled' && cRes.value.data) {
        setClasses(cRes.value.data);
        setForm((prev) => ({ ...prev, classId: prev.classId || cRes.value.data[0]?.id || '' }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setFile(null);
    setCourseId('');
    setSemesterId('');
    setEditingId(null);
    setForm({ classId: classes[0]?.id || '', title: '', body: '' });
    setIsModalOpen(true);
  };

  const openEdit = (n: StaffNoteItem) => {
    setFile(null);
    setEditingId(n.id);
    setForm({ classId: n.classId, title: n.title, body: n.body });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.classId || !form.title.trim() || (!form.body.trim() && !file && !attached)) return;
    try {
      setSaving(true);
      const payload = { classId: form.classId, title: form.title.trim(), body: form.body.trim() };
      if (editingId) {
        await staffNotesApi.update(editingId, payload);
      } else if (file) {
        if (file.size > 10 * 1024 * 1024 || !file.size) throw new Error('Choose a non-empty file up to 10 MB.');
        const data = new FormData();
        for (const [key, value] of Object.entries({ ...payload, semesterId, courseId })) data.append(key, value);
        data.append('file', file);
        await staffNotesApi.upload(data);
      } else {
        await staffNotesApi.create(payload);
      }
      setIsModalOpen(false);
      await loadData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Could not save class note.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (n: StaffNoteItem) => {
    const ok = await confirmDialog({
      title: 'Delete Class Note',
      message: `Delete "${n.title}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await staffNotesApi.remove(n.id);
    await loadData();
  };

  const filtered = useMemo(
    () => notes.filter((n) => !filterClassId || n.classId === filterClassId),
    [notes, filterClassId]
  );

  const classLabel = (id: string) => {
    const cls = classes.find((c) => c.id === id);
    return cls ? `${cls.name} (Sec ${cls.section}) · ${cls.batch}` : 'Class';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <PageHeader
        title="Class Notes"
        badge={`${notes.length} notes`}
        actions={
          canWrite ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus style={{ width: '14px', height: '14px' }} />}
              onClick={openCreate}
            >
              Publish Note
            </Button>
          ) : undefined
        }
      />

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px', boxSizing: 'border-box' }}>
        <Dropdown
          align="left"
          width="260px"
          triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
          triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '220px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
          trigger={
            <>
              <span className="truncate">{filterClassId ? classLabel(filterClassId) : 'All Classes'}</span>
              <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            </>
          }
          items={[
            { label: 'All Classes', checked: !filterClassId, onClick: () => setFilterClassId('') },
            ...classes.map((c) => ({
              label: `${c.name} (Sec ${c.section}) · ${c.batch}`,
              checked: filterClassId === c.id,
              onClick: () => setFilterClassId(c.id),
            })),
          ]}
        />
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Title</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Class</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Content</TableHead>
                  {canWrite && <TableHead style={{ width: '100px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={canWrite ? 4 : 3} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading notes...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableEmptyState colSpan={canWrite ? 4 : 3} title="No class notes" description="Publish notes to share study material with a class." />
                ) : (
                  filtered.map((n) => (
                    <TableRow key={n.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{n.title}</span>
                      </TableCell>
                      <TableCell style={{ width: '200px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{classLabel(n.classId)}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{n.body}</span>
                        {n.courseName && <span className="block text-xs text-zinc-500">{n.semesterName} · {n.courseName}</span>}
                        {n.fileName && <NoteDownload portal={admin ? 'admin' : 'employee'} id={n.id} fileName={n.fileName} />}
                      </TableCell>
                      {canWrite && (
                        <TableCell style={{ width: '100px', padding: '12px 16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Button variant="ghost" size="sm" onClick={() => openEdit(n)}>
                              <Pencil style={{ width: '14px', height: '14px' }} />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(n)}>
                              <Trash2 style={{ width: '14px', height: '14px' }} />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Class Note' : 'Publish Class Note'}>
        <form onSubmit={handleSave}>
          <FormStack>
            <FormField label="Class" required>
              <Select aria-label="Class" value={form.classId} disabled={Boolean(attached)}
                options={classes.map(c => ({ value: c.id, label: classLabel(c.id) }))}
                onChange={e => {
                  setForm({ ...form, classId: e.target.value });
                  setSemesterId('');
                  setCourseId('');
                }} />
            </FormField>
            <FormField label="Title" required>
              <Input
                required
                placeholder="e.g. Week 4 Lecture Notes"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </FormField>
            {!editingId && <FormField label="Attachment · PDF, DOC or DOCX, up to 10 MB">
              <input type="file" accept=".pdf,.doc,.docx" className="w-full text-sm" key={String(isModalOpen)}
                onChange={e => setFile(e.target.files?.[0] ?? null)} />
            </FormField>}
            {attached && <span className="truncate text-sm">{attached}</span>}
            {file && <>
              <FormField label="Semester" required>
                <Select aria-label="Semester" value={semesterId} placeholder={terms.length ? 'Select semester' : 'No semesters for this batch'}
                  options={terms.map(t => ({ value: t.id, label: t.name }))}
                  onChange={e => { setSemesterId(e.target.value); setCourseId(''); }} />
              </FormField>
              <FormField label="Course" required>
                <Select aria-label="Course" value={courseId} disabled={!semesterId}
                  placeholder={courses.length ? 'Select course' : 'No courses for this semester'}
                  options={courses.map(c => ({ value: c.id, label: c.code + ' · ' + c.name }))}
                  onChange={e => setCourseId(e.target.value)} />
              </FormField>
            </>}
            <FormField label="Content" required={!file && !attached}>
              <textarea
                required={!file && !attached}
                rows={5}
                placeholder="Write notes or study instructions..."
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ width: '100%', padding: '10px 12px', boxSizing: 'border-box', resize: 'vertical' }}
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving || Boolean(file && (!semesterId || !courseId))}>{saving ? 'Saving...' : editingId ? 'Update Note' : 'Publish Note'}</Button>
            </div>
          </FormStack>
        </form>
      </Modal>
    </div>
  );
}
