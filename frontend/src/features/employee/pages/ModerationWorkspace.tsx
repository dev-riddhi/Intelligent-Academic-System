import { useState, useEffect } from 'react';
import { FileCheck2 } from 'lucide-react';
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
  Select,
} from '@/components/common';
import { employeeApi, type QuestionPaperItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function ModerationWorkspace() {
  const { alert: alertDialog } = useDialog();
  const [papers, setPapers] = useState<QuestionPaperItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewingPaper, setReviewingPaper] = useState<QuestionPaperItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    decision: 'MODERATED' as 'MODERATED' | 'REVISION_REQUESTED',
    moderationRemarks: '',
  });

  const fetchPapers = () => {
    setLoading(true);
    employeeApi
      .getModerationQuestionPapers()
      .then((res) => setPapers(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setPapers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPapers();
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingPaper) return;
    try {
      setIsSubmitting(true);
      await employeeApi.reviewModerationQuestionPaper(reviewingPaper.id, {
        decision: reviewForm.decision,
        moderationRemarks: reviewForm.moderationRemarks.trim() || undefined,
      });
      setReviewingPaper(null);
      fetchPapers();
    } catch (err: any) {
      await alertDialog({
        title: 'Review Failed',
        message: err?.message || 'Unable to submit moderation review.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Question Moderation"
        badge={loading ? 'Loading...' : `${papers.length} Pending`}
        badgeVariant="gold"
      />

      <Card>
        <CardHeader
          title="Pending Moderation Queue"
          actions={
            <Badge variant="neutral" icon={<FileCheck2 style={{ width: '11px', height: '11px', flexShrink: 0 }} />}>
              {papers.length} Papers
            </Badge>
          }
        />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="740px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Exam</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ minWidth: '210px', padding: '12px 12px' }}>File Path</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading moderation queue..." />
                ) : papers.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No papers pending moderation" />
                ) : (
                  papers.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell style={{ width: '170px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{p.exam?.name || p.examId.slice(0, 8)}</span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate block">{p.subject?.code || p.subjectId.slice(0, 8)}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '210px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">{p.filePath}</span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <Badge variant="warning" size="sm">{p.status}</Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setReviewingPaper(p);
                            setReviewForm({ decision: 'MODERATED', moderationRemarks: '' });
                          }}
                        >
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal
        isOpen={Boolean(reviewingPaper)}
        onClose={() => setReviewingPaper(null)}
        title="Review Question Paper"
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setReviewingPaper(null)}>Cancel</Button>
            <Button type="submit" form="mod-review-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        }
      >
        <form id="mod-review-form" onSubmit={handleReviewSubmit} style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
          <Select
            label="Moderation Decision"
            fullWidth
            value={reviewForm.decision}
            onChange={(val) => setReviewForm({ ...reviewForm, decision: val as any })}
            options={[
              { value: 'MODERATED', label: 'Approve (MODERATED)' },
              { value: 'REVISION_REQUESTED', label: 'Request Revision' },
            ]}
          />
          <Input
            label="Moderation Remarks"
            placeholder="Comments for question setter..."
            value={reviewForm.moderationRemarks}
            onChange={(e) => setReviewForm({ ...reviewForm, moderationRemarks: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
