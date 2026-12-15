import { useState, useEffect } from 'react';
import { Plus, Send, Pencil, FileText } from 'lucide-react';
import {
  PageHeader,
  Badge,
  Button,
  Card,
  CardHeader,
  CardContent,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  TableLoadingState,
  Modal,
  Input,
} from '@/components/common';
import { employeeApi, type QuestionPaperItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function TeacherQuestionPapers() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [papers, setPapers] = useState<QuestionPaperItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPaper, setEditingPaper] = useState<QuestionPaperItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    examId: '',
    subjectId: '',
    filePath: '',
    contentHash: '',
    version: '1',
  });

  const fetchPapers = () => {
    setIsLoading(true);
    employeeApi
      .getTeacherQuestionPapers()
      .then((res) => setPapers(Array.isArray(res?.data) ? res.data : []))
      .catch((err) => {
        console.warn('Failed to load question papers:', err?.message);
        setPapers([]);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchPapers();
  }, []);

  const openCreate = () => {
    setEditingPaper(null);
    setFormData({ examId: '', subjectId: '', filePath: '', contentHash: '', version: '1' });
    setIsModalOpen(true);
  };

  const openEdit = (paper: QuestionPaperItem) => {
    setEditingPaper(paper);
    setFormData({
      examId: paper.examId,
      subjectId: paper.subjectId,
      filePath: paper.filePath,
      contentHash: paper.contentHash || '',
      version: String(paper.version || 1),
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (editingPaper) {
        await employeeApi.updateTeacherQuestionPaper(editingPaper.id, {
          filePath: formData.filePath.trim(),
          contentHash: formData.contentHash.trim() || undefined,
        });
      } else {
        await employeeApi.createTeacherQuestionPaper({
          examId: formData.examId.trim(),
          subjectId: formData.subjectId.trim(),
          filePath: formData.filePath.trim(),
          contentHash: formData.contentHash.trim() || undefined,
          version: Math.max(1, parseInt(formData.version, 10) || 1),
        });
      }
      setIsModalOpen(false);
      fetchPapers();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save question paper.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitForModeration = async (paper: QuestionPaperItem) => {
    const confirmed = await confirmDialog({
      title: 'Submit for Moderation',
      message: `Submit question paper v${paper.version} for moderation review?`,
      confirmText: 'Submit',
      cancelText: 'Cancel',
      variant: 'primary',
    });
    if (!confirmed) return;

    try {
      await employeeApi.submitTeacherQuestionPaper(paper.id);
      fetchPapers();
    } catch (err: any) {
      await alertDialog({
        title: 'Submit Failed',
        message: err?.message || 'Unable to submit question paper.',
        variant: 'danger',
      });
    }
  };

  const getStatusVariant = (status: string) => {
    if (status === 'PUBLISHED' || status === 'COE_APPROVED' || status === 'MODERATED') return 'success';
    if (status === 'REVISION_REQUESTED') return 'failure';
    if (status === 'SUBMITTED_FOR_MODERATION') return 'warning';
    return 'neutral';
  };

  return (
    <>
      <PageHeader
        title="Question Papers"
        badge={isLoading ? 'Loading...' : `${papers.length} Papers`}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={openCreate}
          >
            Draft Question Paper
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Authored Question Papers"
          actions={
            <Badge variant="neutral" icon={<FileText style={{ width: '11px', height: '11px', flexShrink: 0 }} />}>
              {papers.length} Total
            </Badge>
          }
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="820px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Exam</TableHead>
                  <TableHead style={{ width: '150px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ minWidth: '210px', padding: '12px 12px' }}>File & Remarks</TableHead>
                  <TableHead style={{ width: '70px', padding: '12px 12px' }}>Ver</TableHead>
                  <TableHead style={{ width: '150px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={6} message="Loading question papers..." />
                ) : papers.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No question papers" description="Draft a question paper for an assigned exam." />
                ) : (
                  papers.map((p) => {
                    const editable = p.status === 'DRAFT' || p.status === 'REVISION_REQUESTED';
                    return (
                      <TableRow key={p.id}>
                        <TableCell style={{ width: '170px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                              {p.exam?.name || p.exam?.title || p.examId.slice(0, 8)}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-500 truncate block">{p.exam?.examType || 'EXAM'}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200 truncate block">
                              {p.subject?.code || p.subjectId.slice(0, 8)}
                            </span>
                            <span className="text-[11px] text-zinc-500 truncate block">{p.subject?.name || '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ minWidth: '210px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate block">{p.filePath}</span>
                            {p.moderationRemarks && (
                              <span className="text-[11px] text-rose-600 dark:text-rose-400 truncate block">{p.moderationRemarks}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '70px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">v{p.version}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <Badge variant={getStatusVariant(p.status)} size="sm" hasDot>
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            {editable && (
                              <>
                                <Button variant="ghost" size="icon-sm" onClick={() => openEdit(p)} title="Edit Paper">
                                  <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                                </Button>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  leftIcon={<Send style={{ width: '11px', height: '11px', flexShrink: 0 }} />}
                                  onClick={() => handleSubmitForModeration(p)}
                                >
                                  Submit
                                </Button>
                              </>
                            )}
                          </div>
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPaper ? 'Edit Question Paper' : 'Draft Question Paper'}
        maxWidth="540px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="qp-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Draft'}
            </Button>
          </div>
        }
      >
        <form
          id="qp-form"
          onSubmit={handleSave}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          {!editingPaper && (
            <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
              <Input
                label="Exam ID (UUID)"
                required
                value={formData.examId}
                onChange={(e) => setFormData({ ...formData, examId: e.target.value })}
              />
              <Input
                label="Subject ID (UUID)"
                required
                value={formData.subjectId}
                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
              />
            </div>
          )}
          <Input
            label="Paper File Path"
            required
            placeholder="/uploads/question-papers/cs201_midterm_v1.pdf"
            value={formData.filePath}
            onChange={(e) => setFormData({ ...formData, filePath: e.target.value })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input
              label="Content Hash (optional)"
              value={formData.contentHash}
              onChange={(e) => setFormData({ ...formData, contentHash: e.target.value })}
            />
            {!editingPaper && (
              <Input
                label="Version"
                type="number"
                min="1"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              />
            )}
          </div>
        </form>
      </Modal>
    </>
  );
}
