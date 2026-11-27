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
  Modal,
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

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '1600px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        title="Tuition & Fees"
        badge={isLoading ? 'Loading...' : `${settledCount} Settled`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px' }} />}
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
            <Table minWidth="650px">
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
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      <span className="text-xs text-zinc-500 py-6 block font-mono">Loading fee records...</span>
                    </TableCell>
                  </TableRow>
                ) : fees.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No fee records" description="No accounts receivables recorded." />
                ) : (
                  fees.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white block">{r.transactionId}</span>
                        <span className="text-[11px] text-zinc-500 truncate block">{r.remarks || '—'}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white block">
                          {r.student ? `${r.student.firstName} ${r.student.lastName}` : '—'}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500">{r.student?.rollNumber || r.id.slice(0, 8)}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
                          ${parseFloat(r.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">{r.paymentMethod}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                          {r.paymentDate ? new Date(r.paymentDate).toLocaleDateString() : '—'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Student ID (UUID)</label>
            <input type="text" required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Transaction ID</label>
            <input type="text" required minLength={5} value={formData.transactionId} onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Amount</label>
            <input type="number" step="0.01" min="0.01" required value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Payment Method</label>
            <select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }}>
              <option value="ONLINE">Online</option>
              <option value="CREDIT_CARD">Credit Card</option>
              <option value="DEBIT_CARD">Debit Card</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="UPI">UPI</option>
              <option value="CASH">Cash</option>
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Remarks</label>
            <input type="text" value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
