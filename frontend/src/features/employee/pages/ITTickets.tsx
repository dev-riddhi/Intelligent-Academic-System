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
  TableLoadingState,
  Modal,
  Input,
  Select,
} from '@/components/common';
import { employeeApi, type ITTicketItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function ITTickets() {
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
    employeeApi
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
      await employeeApi.createITTicket({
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
      await employeeApi.updateITTicket(id, { status });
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

  const statusOptions = [
    { value: 'OPEN', label: 'OPEN' },
    { value: 'IN_PROGRESS', label: 'IN_PROGRESS' },
    { value: 'RESOLVED', label: 'RESOLVED' },
    { value: 'CLOSED', label: 'CLOSED' },
  ];

  const priorityOptions = [
    { value: 'LOW', label: 'LOW' },
    { value: 'MEDIUM', label: 'MEDIUM' },
    { value: 'HIGH', label: 'HIGH' },
    { value: 'CRITICAL', label: 'CRITICAL' },
  ];

  return (
    <>
      <PageHeader
        title="IT Tickets"
        badge={isLoading ? 'Loading...' : `${openCount} Open`}
        badgeVariant="gold"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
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
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{t.id}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{t.title}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{t.reportedBy || 'Staff'}</span>
                        </div>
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
                          size="sm"
                          value={t.status}
                          onChange={(val) => handleStatusChange(t.id, val as any)}
                          options={statusOptions}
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
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="ticket-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Ticket'}
            </Button>
          </div>
        }
      >
        <form id="ticket-form" onSubmit={handleCreateTicket} style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
          <Input
            label="Title"
            minLength={5}
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Select
              label="Priority"
              fullWidth
              value={formData.priority}
              onChange={(val) => setFormData({ ...formData, priority: val as any })}
              options={priorityOptions}
            />
            <Input
              label="Category"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
