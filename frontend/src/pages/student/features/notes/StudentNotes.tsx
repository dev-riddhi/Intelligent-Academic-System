import { NoteDownload } from '@/components/common/NoteDownload';
import { useEffect, useState } from 'react';
import { Plus, Loader2, Pencil, Trash2 } from 'lucide-react';
import {
  Button,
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
  Input,
  FormField,
  FormStack,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { studentNotesApi, type StudentNoteItem } from './api';

export default function StudentNotes() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<StudentNoteItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', body: '' });

  const loadNotes = async () => {
    try {
      setLoading(true);
      const res = await studentNotesApi.list();
      if (res.data) setNotes(res.data);
    } catch (err) {
      console.error('Failed to load student notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ title: '', body: '' });
    setIsModalOpen(true);
  };

  const openEdit = (n: StudentNoteItem) => {
    setEditingId(n.id);
    setForm({ title: n.title, body: n.body });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    try {
      setSaving(true);
      const payload = { title: form.title.trim(), body: form.body.trim() };
      if (editingId) {
        await studentNotesApi.update(editingId, payload);
      } else {
        await studentNotesApi.create(payload);
      }
      setIsModalOpen(false);
      await loadNotes();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Could not save note.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (n: StudentNoteItem) => {
    const ok = await confirmDialog({
      title: 'Delete Note',
      message: `Delete "${n.title}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await studentNotesApi.remove(n.id);
    await loadNotes();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <PageHeader
        title="Notes"
        badge={`${notes.length} notes`}
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px' }} />}
            onClick={openCreate}
          >
            New Note
          </Button>
        }
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="640px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Title</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Source</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Content</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading notes...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : notes.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No notes yet" description="Create personal study notes or view class notes published by faculty." />
                ) : (
                  notes.map((n) => {
                    const isClassNote = Boolean(n.classId);
                    return (
                      <TableRow key={n.id}>
                        <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{n.title}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <Badge variant={isClassNote ? 'scholar' : 'neutral'}>
                            {isClassNote ? 'Class Note' : 'Personal'}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{n.body}</span>
                        {n.courseName && <span className="block text-xs text-zinc-500">{n.semesterName} · {n.courseName}</span>}
                        {n.fileName && <NoteDownload portal="student" id={n.id} fileName={n.fileName} />}
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                          {!isClassNote && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Button variant="ghost" size="sm" onClick={() => openEdit(n)}>
                                <Pencil style={{ width: '14px', height: '14px' }} />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDelete(n)}>
                                <Trash2 style={{ width: '14px', height: '14px' }} />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Note' : 'New Personal Note'}>
        <form onSubmit={handleSave}>
          <FormStack>
            <FormField label="Title" required>
              <Input
                required
                placeholder="e.g. Algorithms Revision"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </FormField>
            <FormField label="Content" required>
              <textarea
                required
                rows={5}
                placeholder="Write your study note..."
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ width: '100%', padding: '10px 12px', boxSizing: 'border-box', resize: 'vertical' }}
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Update Note' : 'Save Note'}</Button>
            </div>
          </FormStack>
        </form>
      </Modal>
    </div>
  );
}
