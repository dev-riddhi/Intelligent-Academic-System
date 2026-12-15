import { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Clock, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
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
import {
  studentApi,
  type StudentTuitionData,
  type StudentTuitionHistoryItem,
  type StudentUpcomingPayment,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function StudentTuition() {
  const { alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [tuitionData, setTuitionData] = useState<StudentTuitionData | null>(null);
  const [history, setHistory] = useState<StudentTuitionHistoryItem[]>([]);
  const [paying, setPaying] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    feeId: '' as string,
    semester: '' as string,
    amount: '',
    paymentMethod: 'ONLINE',
    remarks: '',
  });

  const fetchTuition = async () => {
    try {
      setLoading(true);
      const [tuiRes, histRes] = await Promise.allSettled([
        studentApi.getTuition(),
        studentApi.getTuitionHistory(),
      ]);
      if (tuiRes.status === 'fulfilled' && tuiRes.value.data) {
        setTuitionData(tuiRes.value.data);
      }
      if (histRes.status === 'fulfilled' && histRes.value.data?.payments) {
        setHistory(histRes.value.data.payments);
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

  const openDirectPayment = () => {
    setPaymentForm({
      feeId: '',
      semester: tuitionData?.currentSemester ? String(tuitionData.currentSemester) : '',
      amount: '',
      paymentMethod: 'ONLINE',
      remarks: '',
    });
    setIsModalOpen(true);
  };

  const openInvoicePayment = (invoice: StudentUpcomingPayment) => {
    setPaymentForm({
      feeId: invoice.id,
      semester: String(invoice.semester),
      amount: String(invoice.totalPayable),
      paymentMethod: 'ONLINE',
      remarks: invoice.remarks || `Semester ${invoice.semester} Tuition Settlement`,
    });
    setIsModalOpen(true);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(paymentForm.amount);
    if (!numericAmount || numericAmount <= 0) return;

    try {
      setPaying(true);
      await studentApi.payTuition({
        ...(paymentForm.feeId ? { feeId: paymentForm.feeId } : {}),
        ...(paymentForm.semester ? { semester: parseInt(paymentForm.semester, 10) } : {}),
        amount: numericAmount,
        paymentMethod: paymentForm.paymentMethod,
        remarks: paymentForm.remarks.trim() || undefined,
      });
      setIsModalOpen(false);
      setPaymentForm({ feeId: '', semester: '', amount: '', paymentMethod: 'ONLINE', remarks: '' });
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

  const upcomingFees = tuitionData?.upcomingFees || [];

  const paymentMethodOptions = [
    { value: 'ONLINE', label: 'Online' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'DEBIT_CARD', label: 'Debit Card' },
    { value: 'UPI', label: 'UPI' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  ];

  const formatMoney = (val?: number) =>
    `$${(val ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <>
      <PageHeader
        title="Tuition & Fees"
        badge={tuitionData?.currentSemesterStatus || 'Tuition'}
        badgeVariant={tuitionData?.currentSemesterStatus === 'COMPLETED' ? 'emerald' : 'gold'}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', minWidth: 0 }}>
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
              onClick={openDirectPayment}
            >
              Make Payment
            </Button>
          </div>
        }
      />

      <section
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
          label="Program Total"
          value={loading ? '...' : formatMoney(tuitionData?.totalProgramAmount)}
          icon={DollarSign}
          trend={tuitionData?.programCode || 'Program'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark={tuitionData?.programName || 'Assessment'}
        />
        <MetricCard
          label="Total Paid"
          value={loading ? '...' : formatMoney(tuitionData?.totalPaidAmount)}
          icon={CheckCircle2}
          trend={`Semester ${tuitionData?.currentSemester ?? '—'}`}
          trendDirection="up"
          accentTheme="emerald"
          benchmark={tuitionData?.currentSemesterStatus || 'Status'}
        />
        <MetricCard
          label="Remaining Balance"
          value={loading ? '...' : formatMoney(tuitionData?.remainingProgramAmount)}
          icon={Clock}
          trend="Program Balance"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Outstanding"
        />
        <MetricCard
          label="Accrued Fines"
          value={loading ? '...' : formatMoney(tuitionData?.totalFine)}
          icon={AlertTriangle}
          trend={`$${tuitionData?.fineRatePerDay ?? 50}/day rate`}
          trendDirection={tuitionData && tuitionData.totalFine > 0 ? 'down' : 'neutral'}
          accentTheme={tuitionData && tuitionData.totalFine > 0 ? 'gold' : 'emerald'}
          benchmark="Late Fees"
        />
      </section>

      <Card>
        <CardHeader
          title="Upcoming & Pending Invoices"
          actions={<Badge variant="neutral">{upcomingFees.length} Pending</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="820px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '150px', padding: '12px 16px' }}>Invoice</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Semester</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Due Date</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Base Fee</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 12px' }}>Fine</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 12px' }}>Payable</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={7} message="Loading pending invoices..." />
                ) : upcomingFees.length === 0 ? (
                  <TableEmptyState colSpan={7} title="No pending invoices" description="All semester tuition installments are settled." />
                ) : (
                  upcomingFees.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell style={{ width: '150px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{inv.transactionId}</span>
                          <span className="text-[11px] text-zinc-500 truncate block">{inv.remarks || 'Tuition Invoice'}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">Sem {inv.semester}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{inv.lastDate}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-900 dark:text-white">{formatMoney(inv.amount)}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 12px' }}>
                        <span className={`font-mono text-xs font-semibold ${inv.fine > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-500'}`}>
                          {formatMoney(inv.fine)} {inv.overdueDays > 0 ? `(${inv.overdueDays}d)` : ''}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-950 dark:text-white">{formatMoney(inv.totalPayable)}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                        <Button variant="primary" size="sm" onClick={() => openInvoicePayment(inv)}>
                          Pay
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

      <Card>
        <CardHeader
          title="Payment History"
          actions={<Badge variant="neutral">{history.length} Transactions</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="840px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Transaction ID</TableHead>
                  <TableHead style={{ width: '90px', padding: '12px 12px' }}>Sem</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Method</TableHead>
                  <TableHead style={{ minWidth: '150px', padding: '12px 12px' }}>Remarks</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Amount</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={7} message="Loading payment records..." />
                ) : history.length === 0 ? (
                  <TableEmptyState colSpan={7} title="No payment transactions recorded" />
                ) : (
                  history.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell style={{ width: '170px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {tx.transactionId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '90px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {tx.semester != null ? `S${tx.semester}` : '—'}
                        </span>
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
                      <TableCell style={{ minWidth: '150px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {tx.remarks || 'Term settlement'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono font-bold text-zinc-900 dark:text-white">
                          {formatMoney(tx.amount)}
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
        title={paymentForm.feeId ? 'Settle Pending Invoice' : 'Make Tuition Payment'}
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
            <Input
              label="Amount ($)"
              type="number"
              step="0.01"
              min="1"
              required
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
            />
            <Select
              label="Payment Method"
              fullWidth
              value={paymentForm.paymentMethod}
              onChange={(val) => setPaymentForm({ ...paymentForm, paymentMethod: val })}
              options={paymentMethodOptions}
            />
          </div>

          <Input
            label="Semester"
            type="number"
            min="1"
            value={paymentForm.semester}
            onChange={(e) => setPaymentForm({ ...paymentForm, semester: e.target.value })}
          />

          <Input
            label="Remarks"
            value={paymentForm.remarks}
            onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
