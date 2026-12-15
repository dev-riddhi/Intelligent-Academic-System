import { useState, useEffect } from 'react';
import { Plus, BookMarked } from 'lucide-react';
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
import { studentApi, type StudentRegistrationItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function StudentRegistrations() {
  const { alert: alertDialog } = useDialog();
  const [registrations, setRegistrations] = useState<StudentRegistrationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    enrollmentId: '',
    subjectId: '',
    remarks: '',
  });

  const fetchRegistrations = () => {
    setLoading(true);
    studentApi
      .getRegistrations()
      .then((res) => setRegistrations(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setRegistrations([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await studentApi.createRegistration({
        enrollmentId: formData.enrollmentId.trim(),
        subjectId: formData.subjectId.trim(),
        remarks: formData.remarks.trim() || undefined,
      });
      setIsModalOpen(false);
      setFormData({ enrollmentId: '', subjectId: '', remarks: '' });
      fetchRegistrations();
    } catch (err: any) {
      await alertDialog({
        title: 'Registration Failed',
        message: err?.message || 'Unable to submit course registration request.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    if (status === 'REGISTERED' || status === 'CREDIT_TRANSFERRED') return 'success';
    if (status === 'ADVISOR_PENDING' || status === 'ADVISOR_APPROVED') return 'warning';
    if (status === 'DROPPED') return 'failure';
    return 'neutral';
  };

  return (
    <>
      <PageHeader
        title="Course Registrations"
        badge={`${registrations.length} Courses`}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={() => setIsModalOpen(true)}
          >
            Request Registration
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Registration Ledger"
          actions={
            <Badge variant="neutral" icon={<BookMarked style={{ width: '11px', height: '11px', flexShrink: 0 }} />}>
              {registrations.length} Total
            </Badge>
          }
        />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ minWidth: '170px', padding: '12px 12px' }}>Remarks</TableHead>
                  <TableHead align="right" style={{ width: '170px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading course registrations..." />
                ) : registrations.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No course registrations" description="Submit a course registration request for advisor approval." />
                ) : (
                  registrations.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">{r.subject?.code || r.subjectId.slice(0, 8)}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.subject?.name || r.subjectId}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '170px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{r.remarks || '—'}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '170px', padding: '12px 16px' }}>
                        <Badge variant={getStatusVariant(r.status)} size="sm" hasDot>{r.status}</Badge>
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
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Request Course Registration"
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="stu-reg-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </div>
        }
      >
        <form id="stu-reg-form" onSubmit={handleSubmit} style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
          <Input label="Enrollment ID (UUID)" required value={formData.enrollmentId} onChange={(e) => setFormData({ ...formData, enrollmentId: e.target.value })} />
          <Input label="Subject ID (UUID)" required value={formData.subjectId} onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })} />
          <Input label="Remarks (optional)" value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
