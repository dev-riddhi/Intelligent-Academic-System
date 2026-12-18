import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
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
  Modal,
  ModalFooter,
  FormField,
  FormGrid,
  FormStack,
  Input,
  Select,
  TableLoadingState,
} from '@/components/common';
import { operationsApiByPortal, type ITTicketItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const TICKET_PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'LOW' },
  { value: 'MEDIUM', label: 'MEDIUM' },
  { value: 'HIGH', label: 'HIGH' },
  { value: 'CRITICAL', label: 'CRITICAL' },
];

const TICKET_STATUS_OPTIONS = [
  { value: 'OPEN', label: 'OPEN' },
  { value: 'IN_PROGRESS', label: 'IN_PROGRESS' },
  { value: 'RESOLVED', label: 'RESOLVED' },
  { value: 'CLOSED', label: 'CLOSED' },
];

export default function ITTickets() {
  const { can, base } = useStaffAccess();
  const operationsApi = operationsApiByPortal[base];
  const canWrite = can('tickets:write');
  const { alert: alertDialog } = useDialog();
  const [tickets, setTickets] = useState<ITTicketItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    priority: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
    category: 'INFRASTRUCTURE',
  });

  const fetchTickets = () => {
    setIsLoading(true);
    operationsApi
      .getITTickets()
      .then((res) => {
        if (res?.data) {
          setTickets(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load tickets:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await operationsApi.createITTicket({
        title: formData.title.trim(),
        priority: formData.priority,
        category: formData.category.trim(),
      });
      setIsModalOpen(false);
      setFormData({ title: '', priority: 'MEDIUM', category: 'INFRASTRUCTURE' });
      fetchTickets();
    } catch (err: any) {
      await alertDialog({
        title: 'Create Failed',
        message: err?.message || 'Unable to create ticket.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED') => {
    try {
      await operationsApi.updateITTicket(id, { status });
      fetchTickets();
    } catch (err: any) {
      await alertDialog({
        title: 'Update Failed',
        message: err?.message || 'Unable to update ticket status.',
        variant: 'danger',
      });
    }
  };

  const openCount = tickets.filter((t) => t.status !== 'RESOLVED' && t.status !== 'CLOSED').length;

  return (
    <>
      <PageHeader
        title="IT Tickets"
        badge={isLoading ? 'Loading...' : `${openCount} Open`}
        badgeVariant="gold"
        actions={
          <Button disabled={!canWrite}
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px' }} />}
            onClick={() => setIsModalOpen(true)}
          >
            New Ticket
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Active Incidents"
          actions={<Badge variant="warning">Queue: {tickets.length}</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="770px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '140px', padding: '12px 16px' }}>Ticket</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ width: '150px', padding: '12px 12px' }}>Requestor</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Priority</TableHead>
                  <TableHead align="right" style={{ width: '150px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={5} message="Loading tickets..." />
                ) : tickets.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No active tickets" description="No service incidents reported." />
                ) : (
                  tickets.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{t.id}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white">{t.title}</span>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{t.reportedBy || 'Staff'}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <Badge
                          variant={t.priority === 'CRITICAL' ? 'failure' : t.priority === 'HIGH' ? 'warning' : 'neutral'}
                          size="sm"
                        >
                          {t.priority}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '150px', padding: '12px 16px' }}>
                        <Select
                          selectSize="sm"
                          fullWidth={false}
                          disabled={!canWrite} aria-label={`Status for ticket ${t.id}`}
                          value={t.status}
                          onChange={(e) =>
                            handleStatusChange(
                              t.id,
                              e.target.value as 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
                            )
                          }
                          options={TICKET_STATUS_OPTIONS}
                        />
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
        title="New IT Ticket"
        maxWidth="520px"
        footer={
          <ModalFooter
            formId="ticket-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Create Ticket"
            submittingLabel="Creating..."
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="ticket-form" onSubmit={handleCreateTicket}>
          <FormStack>
            <FormField label="Title" required>
              <Input
                minLength={5}
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </FormField>

            <FormGrid>
              <FormField label="Priority">
                <Select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      priority: e.target.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
                    })
                  }
                  options={TICKET_PRIORITY_OPTIONS}
                />
              </FormField>

              <FormField label="Category">
                <Input
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
