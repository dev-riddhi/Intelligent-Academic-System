import { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Clock, CheckCircle2, Download } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  MetricGrid,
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
  ModalFooter,
  FormField,
  FormGrid,
  FormStack,
  Input,
  Select,
  TableLoadingState,
} from '@/components/common';
import { studentApi, type StudentTuitionData, type StudentTuitionHistoryItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const PAYMENT_METHOD_OPTIONS = [
  { value: 'ONLINE', label: 'ONLINE' },
  { value: 'CREDIT_CARD', label: 'CREDIT_CARD' },
  { value: 'DEBIT_CARD', label: 'DEBIT_CARD' },
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'BANK_TRANSFER' },
];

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
        message: `Tuition payment of ₹${numericAmount.toFixed(2)} recorded.`,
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
    <>
      <PageHeader
        title="Tuition & Fees"
        badge={summary?.paymentStatus ? summary.paymentStatus.replace(/_/g, ' ') : 'Tuition'}
        badgeVariant={summary?.outstandingBalance === '₹0.00' ? 'emerald' : 'gold'}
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

      <MetricGrid>
        <MetricCard
          label="Term Tuition"
          value={loading ? '...' : (summary?.totalTuitionPerTerm || '₹0.00')}
          icon={DollarSign}
          trend={summary?.totalProgramFee ? `Program Total: ${summary.totalProgramFee}` : (summary?.scholarshipGrant || 'Direct Assessment')}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Per Semester"
        />
        <MetricCard
          label="Scholarship / Aid"
          value={loading ? '...' : (summary?.scholarshipGrant || '₹0.00')}
          icon={CheckCircle2}
          trend="Applied"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Credit"
        />
        <MetricCard
          label="Net Paid"
          value={loading ? '...' : (summary?.amountPaid || '₹0.00')}
          icon={CheckCircle2}
          trend={summary?.paymentStatus ? summary.paymentStatus.replace(/_/g, ' ') : 'Settled'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Verified"
        />
        <MetricCard
          label="Outstanding Balance"
          value={loading ? '...' : (summary?.outstandingBalance || '₹0.00')}
          icon={Clock}
          trend={summary?.nextBillingCycle || 'Current Cycle'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Due"
        />
      </MetricGrid>

      {tuitionData?.semesterFees && tuitionData.semesterFees.length > 0 && (
        <Card>
          <CardHeader
            title="Semester Fee Breakdown"
            actions={<Badge variant="neutral">{tuitionData.semesterFees.length} Semesters</Badge>}
          />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '160px', padding: '12px 16px' }}>Semester</TableHead>
                    <TableHead style={{ minWidth: '140px', padding: '12px 12px' }}>Batch</TableHead>
                    <TableHead align="right" style={{ width: '130px', padding: '12px 12px' }}>Semester Fee</TableHead>
                    <TableHead align="right" style={{ width: '130px', padding: '12px 12px' }}>Paid</TableHead>
                    <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tuitionData.semesterFees.map((sf) => (
                    <TableRow key={sf.id}>
                      <TableCell style={{ width: '160px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                          {sf.semester?.name || `Semester ${sf.semesterNumber}`}
                        </span>
                      </TableCell>
                      <TableCell style={{ minWidth: '140px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {sf.batch?.name || '—'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono font-semibold text-zinc-900 dark:text-white">
                          ₹{Number(sf.semesterFee || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                          ₹{Number(sf.paidAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant={sf.status === 'COMPLETED' ? 'success' : 'warning'} size="sm" hasDot>
                          {sf.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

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
                  <TableLoadingState colSpan={6} message="Loading payment records..." />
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
                          ₹{parseFloat(tx.amount || '0').toFixed(2)}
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
          <ModalFooter
            formId="tuition-pay-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Submit Payment"
            submittingLabel="Processing..."
            isSubmitting={paying}
          />
        }
      >
        <form id="tuition-pay-form" onSubmit={handlePayment}>
          <FormStack>
            <FormGrid>
              <FormField label="Amount (₹)" required>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                />
              </FormField>

              <FormField label="Payment Method">
                <Select
                  value={paymentForm.paymentMethod}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })
                  }
                  options={PAYMENT_METHOD_OPTIONS}
                />
              </FormField>
            </FormGrid>

            <FormField label="Remarks">
              <Input
                value={paymentForm.remarks}
                onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
              />
            </FormField>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
