import { useState, useEffect } from 'react';
import { Receipt, CheckCircle2, Clock, AlertTriangle, Plus } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  Button,
  Badge,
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
import { employeeApi, type AccountsFeeItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AccountsFees() {
  const { alert: alertDialog } = useDialog();
  const [fees, setFees] = useState<AccountsFeeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    transactionId: '',
    amount: '',
    paymentMethod: 'ONLINE',
    remarks: '',
  });

  const fetchFees = () => {
    setIsLoading(true);
    employeeApi
      .getAccountsFees()
      .then((res) => {
        if (res?.data) {
          setFees(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load accounts fees:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchFees();
  }, []);

  const handleRecordFee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.recordAccountsFee({
        studentId: formData.studentId.trim(),
        transactionId: formData.transactionId.trim(),
        amount: parseFloat(formData.amount) || 0,
        paymentMethod: formData.paymentMethod,
        remarks: formData.remarks.trim() || undefined,
      });
      setIsModalOpen(false);
      setFormData({ studentId: '', transactionId: '', amount: '', paymentMethod: 'ONLINE', remarks: '' });
      fetchFees();
    } catch (err: any) {
      await alertDialog({
        title: 'Record Failed',
        message: err?.message || 'Unable to record fee payment.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCollected = fees.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const settledCount = fees.filter((f) => f.status === 'COMPLETED').length;

  const paymentMethodOptions = [
    { value: 'ONLINE', label: 'Online' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'DEBIT_CARD', label: 'Debit Card' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'UPI', label: 'UPI' },
    { value: 'CASH', label: 'Cash' },
  ];

  return (
    <>
      <PageHeader
        title="Tuition & Fees"
        badge={isLoading ? 'Loading...' : `${settledCount} Settled`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={() => {
              setFormData((prev) => ({ ...prev, transactionId: `TXN-${Date.now().toString().slice(-6)}` }));
              setIsModalOpen(true);
            }}
          >
            Record Payment
          </Button>
        }
      />

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <MetricCard label="Total Collected" value={`$${totalCollected.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={Receipt} trend={`${fees.length} Receipts`} trendDirection="up" accentTheme="emerald" benchmark="Current Term" />
        <MetricCard label="Settled Rate" value={fees.length > 0 ? `${Math.round((settledCount / fees.length) * 100)}%` : '0%'} icon={CheckCircle2} trend="Completed" trendDirection="up" accentTheme="emerald" benchmark="Processed" />
        <MetricCard label="Payment Methods" value={fees.length > 0 ? `${new Set(fees.map((f) => f.paymentMethod)).size} Types` : '0'} icon={Clock} trend="Channels" trendDirection="neutral" accentTheme="scholar" benchmark="Verified" />
        <MetricCard label="Pending Audit" value={fees.filter((f) => f.status !== 'COMPLETED').length} icon={AlertTriangle} trend="In Review" trendDirection="neutral" accentTheme="gold" benchmark="Queue" />
      </div>

      <Card>
        <CardHeader
          title="Account Balances"
          actions={<Badge variant="neutral">{fees.length} Records</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="820px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Transaction</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Student</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Amount</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Method</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Standing</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={6} message="Loading fee records..." />
                ) : fees.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No fee records" description="No accounts receivables recorded." />
                ) : (
                  fees.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white block truncate">{r.transactionId}</span>
                          <span className="text-[11px] text-zinc-500 truncate block">{r.remarks || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white block truncate">
                            {r.student ? `${r.student.firstName} ${r.student.lastName}` : '—'}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500 block truncate">{r.student?.rollNumber || r.id.slice(0, 8)}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                          ${parseFloat(r.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate block">{r.paymentMethod}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono truncate block">
                            {r.paymentDate ? new Date(r.paymentDate).toLocaleDateString() : '—'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <Badge variant={r.status === 'COMPLETED' ? 'success' : 'warning'} size="sm" hasDot>
                          {r.status}
                        </Badge>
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
        title="Record Fee Payment"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="fee-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Recording...' : 'Record Payment'}
            </Button>
          </div>
        }
      >
        <form id="fee-form" onSubmit={handleRecordFee} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input
            label="Student ID (UUID)"
            required
            value={formData.studentId}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          />
          <Input
            label="Transaction ID"
            required
            minLength={5}
            value={formData.transactionId}
            onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
          />
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          />
          <Select
            label="Payment Method"
            fullWidth
            value={formData.paymentMethod}
            onChange={(val) => setFormData({ ...formData, paymentMethod: val })}
            options={paymentMethodOptions}
          />
          <div className="md:col-span-2" style={{ minWidth: 0, boxSizing: 'border-box' }}>
            <Input
              label="Remarks"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
