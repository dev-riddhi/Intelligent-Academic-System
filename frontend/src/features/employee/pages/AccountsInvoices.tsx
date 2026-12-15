import { useState, useEffect } from 'react';
import { Plus, Pencil, FileText } from 'lucide-react';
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
import { employeeApi, type AccountsInvoiceItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AccountsInvoices() {
  const { alert: alertDialog } = useDialog();
  const [invoices, setInvoices] = useState<AccountsInvoiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<AccountsInvoiceItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [createForm, setCreateForm] = useState({
    studentId: '',
    academicYearId: '',
    semesterId: '',
    invoiceNumber: '',
    grossAmount: '',
    scholarshipWaiver: '0',
    dueDate: new Date().toISOString().split('T')[0],
    remarks: '',
  });

  const [editForm, setEditForm] = useState({
    scholarshipWaiver: '0',
    status: 'UNPAID' as 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'WAIVED' | 'CANCELLED',
    remarks: '',
  });

  const fetchInvoices = () => {
    setIsLoading(true);
    employeeApi
      .getAccountsInvoices()
      .then((res) => setInvoices(Array.isArray(res?.data) ? res.data : []))
      .catch((err) => {
        console.warn('Failed to load fee invoices:', err?.message);
        setInvoices([]);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.createAccountsInvoice({
        studentId: createForm.studentId.trim(),
        academicYearId: createForm.academicYearId.trim(),
        semesterId: createForm.semesterId.trim() || undefined,
        invoiceNumber: createForm.invoiceNumber.trim(),
        grossAmount: Number(createForm.grossAmount) || 0,
        scholarshipWaiver: Number(createForm.scholarshipWaiver) || 0,
        dueDate: createForm.dueDate,
        remarks: createForm.remarks.trim() || undefined,
      });
      setIsCreateOpen(false);
      fetchInvoices();
    } catch (err: any) {
      await alertDialog({
        title: 'Create Failed',
        message: err?.message || 'Unable to create fee invoice.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;
    try {
      setIsSubmitting(true);
      await employeeApi.updateAccountsInvoice(editingInvoice.id, {
        scholarshipWaiver: Number(editForm.scholarshipWaiver) || 0,
        status: editForm.status,
        remarks: editForm.remarks.trim() || undefined,
      });
      setEditingInvoice(null);
      fetchInvoices();
    } catch (err: any) {
      await alertDialog({
        title: 'Update Failed',
        message: err?.message || 'Unable to update fee invoice.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    if (status === 'PAID' || status === 'WAIVED') return 'success';
    if (status === 'PARTIALLY_PAID') return 'warning';
    if (status === 'UNPAID') return 'failure';
    return 'neutral';
  };

  const statusOptions = [
    { value: 'UNPAID', label: 'UNPAID' },
    { value: 'PARTIALLY_PAID', label: 'PARTIALLY_PAID' },
    { value: 'PAID', label: 'PAID' },
    { value: 'WAIVED', label: 'WAIVED' },
    { value: 'CANCELLED', label: 'CANCELLED' },
  ];

  const formatMoney = (v: string | number) =>
    `$${(Number(v) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <>
      <PageHeader
        title="Fee Invoices"
        badge={isLoading ? 'Loading...' : `${invoices.length} Invoices`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={() => {
              setCreateForm({
                studentId: '',
                academicYearId: '',
                semesterId: '',
                invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
                grossAmount: '',
                scholarshipWaiver: '0',
                dueDate: new Date().toISOString().split('T')[0],
                remarks: '',
              });
              setIsCreateOpen(true);
            }}
          >
            Issue Invoice
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Tuition Invoices & Clearance Status"
          actions={
            <Badge variant="neutral" icon={<FileText style={{ width: '11px', height: '11px', flexShrink: 0 }} />}>
              {invoices.length} Records
            </Badge>
          }
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="880px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '150px', padding: '12px 16px' }}>Invoice #</TableHead>
                  <TableHead style={{ minWidth: '170px', padding: '12px 12px' }}>Student</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Gross</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Waiver</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Net Due</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Due Date</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '80px', padding: '12px 16px' }}>Edit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={8} message="Loading fee invoices..." />
                ) : invoices.length === 0 ? (
                  <TableEmptyState colSpan={8} title="No fee invoices" description="No tuition invoices issued yet." />
                ) : (
                  invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell style={{ width: '150px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{inv.invoiceNumber}</span>
                          <span className="text-[11px] text-zinc-500 truncate block">{inv.remarks || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '170px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {inv.student ? `${inv.student.firstName || ''} ${inv.student.lastName || ''}`.trim() : inv.studentId.slice(0, 8)}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500 truncate block">
                            {inv.student?.rollNumber || inv.studentId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{formatMoney(inv.grossAmount)}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">{formatMoney(inv.scholarshipWaiver)}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-950 dark:text-white">{formatMoney(inv.netAmount)}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{inv.dueDate}</span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <Badge variant={getStatusVariant(inv.status)} size="sm" hasDot>
                          {inv.status}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '80px', padding: '12px 16px' }}>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => {
                            setEditingInvoice(inv);
                            setEditForm({
                              scholarshipWaiver: String(inv.scholarshipWaiver ?? 0),
                              status: inv.status as any,
                              remarks: inv.remarks || '',
                            });
                          }}
                          title="Update Invoice"
                        >
                          <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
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
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Issue Fee Invoice"
        maxWidth="600px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button type="submit" form="create-invoice-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Issuing...' : 'Issue Invoice'}
            </Button>
          </div>
        }
      >
        <form id="create-invoice-form" onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input
            label="Student ID (UUID)"
            required
            value={createForm.studentId}
            onChange={(e) => setCreateForm({ ...createForm, studentId: e.target.value })}
          />
          <Input
            label="Academic Year ID (UUID)"
            required
            value={createForm.academicYearId}
            onChange={(e) => setCreateForm({ ...createForm, academicYearId: e.target.value })}
          />
          <Input
            label="Semester ID (UUID, optional)"
            value={createForm.semesterId}
            onChange={(e) => setCreateForm({ ...createForm, semesterId: e.target.value })}
          />
          <Input
            label="Invoice Number"
            required
            value={createForm.invoiceNumber}
            onChange={(e) => setCreateForm({ ...createForm, invoiceNumber: e.target.value })}
          />
          <Input
            label="Gross Amount"
            type="number"
            min="0"
            step="0.01"
            required
            value={createForm.grossAmount}
            onChange={(e) => setCreateForm({ ...createForm, grossAmount: e.target.value })}
          />
          <Input
            label="Scholarship Waiver"
            type="number"
            min="0"
            step="0.01"
            value={createForm.scholarshipWaiver}
            onChange={(e) => setCreateForm({ ...createForm, scholarshipWaiver: e.target.value })}
          />
          <Input
            label="Due Date"
            type="date"
            required
            value={createForm.dueDate}
            onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
          />
          <Input
            label="Remarks"
            value={createForm.remarks}
            onChange={(e) => setCreateForm({ ...createForm, remarks: e.target.value })}
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editingInvoice)}
        onClose={() => setEditingInvoice(null)}
        title={editingInvoice ? `Update ${editingInvoice.invoiceNumber}` : 'Update Invoice'}
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setEditingInvoice(null)}>Cancel</Button>
            <Button type="submit" form="edit-invoice-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Update Invoice'}
            </Button>
          </div>
        }
      >
        <form id="edit-invoice-form" onSubmit={handleUpdate} style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
          <Select
            label="Clearance Status"
            fullWidth
            value={editForm.status}
            onChange={(val) => setEditForm({ ...editForm, status: val as any })}
            options={statusOptions}
          />
          <Input
            label="Scholarship Waiver"
            type="number"
            min="0"
            step="0.01"
            value={editForm.scholarshipWaiver}
            onChange={(e) => setEditForm({ ...editForm, scholarshipWaiver: e.target.value })}
          />
          <Input
            label="Remarks"
            value={editForm.remarks}
            onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
