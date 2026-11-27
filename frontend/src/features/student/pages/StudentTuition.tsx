import { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Clock, CheckCircle2, Download, Loader2 } from 'lucide-react';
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
import { studentApi, type StudentTuitionData, type StudentTuitionHistoryItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function StudentTuition() {
  const { alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [tuitionData, setTuitionData] = useState<StudentTuitionData | null>(null);
  const [paying, setPaying] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'ONLINE',
    remarks: '',
  });

  const fetchTuition = async () => {
    try {
      setLoading(true);
      const res = await studentApi.getTuition();
      if (res.data) {
        setTuitionData(res.data);
      }
    } catch (err) {
      console.error('Failed to load student tuition:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTuition();
  }, []);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(paymentForm.amount);
    if (!numericAmount || numericAmount <= 0) return;

    try {
      setPaying(true);
      await studentApi.payTuition({
        amount: numericAmount,
        paymentMethod: paymentForm.paymentMethod,
        remarks: paymentForm.remarks.trim() || undefined,
      });
      setIsModalOpen(false);
      setPaymentForm({ amount: '', paymentMethod: 'ONLINE', remarks: '' });
      await fetchTuition();
      await alertDialog({
        title: 'Payment Confirmed',
        message: `Tuition payment of $${numericAmount.toFixed(2)} recorded.`,
        variant: 'success',
      });
    } catch (err: any) {
      console.error('Payment failed:', err);
      await alertDialog({
        title: 'Payment Error',
        message: err?.message || 'Payment processing could not be completed.',
        variant: 'danger',
      });
    } finally {
      setPaying(false);
    }
  };

  const summary = tuitionData?.accountSummary;
  const history: StudentTuitionHistoryItem[] = tuitionData?.paymentHistory || [];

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
        badge={summary?.paymentStatus ? summary.paymentStatus.replace(/_/g, ' ') : 'Tuition'}
        badgeVariant={summary?.outstandingBalance === '$0.00' ? 'emerald' : 'gold'}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <Button
              variant="outline"
              size="md"
              leftIcon={<Download style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={() => window.print()}
            >
              Statement
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<CreditCard style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={() => setIsModalOpen(true)}
            >
              Make Payment
            </Button>
          </div>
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
        <MetricCard
          label="Term Tuition"
          value={loading ? '...' : (summary?.totalTuitionPerTerm || '$0.00')}
          icon={DollarSign}
          trend={summary?.scholarshipGrant || 'Direct Assessment'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Gross Assessment"
        />
        <MetricCard
          label="Scholarship / Aid"
          value={loading ? '...' : (summary?.scholarshipGrant || '$0.00')}
          icon={CheckCircle2}
          trend="Applied"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Credit"
        />
        <MetricCard
          label="Net Paid"
          value={loading ? '...' : (summary?.amountPaid || '$0.00')}
          icon={CheckCircle2}
          trend={summary?.paymentStatus ? summary.paymentStatus.replace(/_/g, ' ') : 'Settled'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Verified"
        />
        <MetricCard
          label="Outstanding Balance"
          value={loading ? '...' : (summary?.outstandingBalance || '$0.00')}
          icon={Clock}
          trend={summary?.nextBillingCycle || 'Current Cycle'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Due"
        />
      </div>

      <Card>
        <CardHeader
          title="Payment History"
          actions={<Badge variant="neutral">{history.length} Transactions</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="810px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Transaction ID</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Method</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Remarks</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Amount</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <div
                        className="text-zinc-500 text-xs"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '40px 16px',
                          gap: '8px',
                          boxSizing: 'border-box',
                        }}
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading payment records...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : history.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No payment transactions recorded" />
                ) : (
                  history.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {tx.transactionId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                          {tx.paymentDate ? new Date(tx.paymentDate).toLocaleDateString() : '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">
                          {tx.paymentMethod ? tx.paymentMethod.replace(/_/g, ' ') : 'Online'}
                        </Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {tx.remarks || 'Term settlement'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white">
                          ${parseFloat(tx.amount || '0').toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <Badge
                          variant={tx.status === 'COMPLETED' ? 'success' : tx.status === 'PENDING' ? 'warning' : 'neutral'}
                          size="sm"
                          hasDot
                        >
                          {tx.status}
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
        title="Make Tuition Payment"
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="tuition-pay-form" variant="primary" size="md" disabled={paying}>
              {paying ? 'Processing...' : 'Submit Payment'}
            </Button>
          </div>
        }
      >
        <form
          id="tuition-pay-form"
          onSubmit={handlePayment}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '14px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Payment Method</label>
              <select
                value={paymentForm.paymentMethod}
                onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
                style={{ width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box' }}
              >
                <option value="ONLINE">ONLINE</option>
                <option value="CREDIT_CARD">CREDIT_CARD</option>
                <option value="DEBIT_CARD">DEBIT_CARD</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Remarks</label>
            <input
              type="text"
              value={paymentForm.remarks}
              onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
              style={{ width: '100%', height: '36px', padding: '0 12px', boxSizing: 'border-box' }}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
