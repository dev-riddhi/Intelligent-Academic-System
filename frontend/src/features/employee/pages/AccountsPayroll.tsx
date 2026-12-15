import { useState, useEffect } from 'react';
import { Banknote } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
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
} from '@/components/common';
import { employeeApi, type AccountsPayrollItem } from '../api';

export default function AccountsPayroll() {
  const [payroll, setPayroll] = useState<AccountsPayrollItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    employeeApi
      .getAccountsPayroll()
      .then((res) => {
        if (res?.data) {
          setPayroll(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load accounts payroll:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const totalBeneficiaries = payroll.reduce((sum, item) => sum + (item.beneficiariesCount || 0), 0);

  return (
    <>
      <PageHeader
        title="Payroll"
        badge={isLoading ? 'Loading...' : `${payroll.length} Cycles`}
        badgeVariant="emerald"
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
          label="Total Cycles"
          value={payroll.length}
          icon={Banknote}
          trend={`${totalBeneficiaries} Staff`}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Historical"
        />
        <MetricCard
          label="Latest Cycle"
          value={payroll[0]?.payPeriod || '—'}
          icon={Banknote}
          trend={payroll[0]?.status || '—'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Disbursed"
        />
        <MetricCard
          label="Latest Gross"
          value={payroll[0]?.totalGrossDisbursed || '$0.00'}
          icon={Banknote}
          trend="Disbursed"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Remitted"
        />
      </div>

      <Card>
        <CardHeader
          title="Disbursements"
          actions={<Badge variant="neutral">Payroll Ledger</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Pay Period</TableHead>
                  <TableHead style={{ width: '150px', padding: '12px 12px' }}>Disbursement Date</TableHead>
                  <TableHead style={{ width: '150px', padding: '12px 12px' }}>Total Gross</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Beneficiaries</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={5} message="Loading payroll cycles..." />
                ) : payroll.length === 0 ? (
                  <TableEmptyState title="No payroll records" description="No disbursement cycles recorded." colSpan={5} />
                ) : (
                  payroll.map((p, idx) => (
                    <TableRow key={idx}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white block truncate">{p.payPeriod}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 font-mono block truncate">{p.disbursementDate}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white block truncate">{p.totalGrossDisbursed}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">{p.beneficiariesCount} Staff</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <Badge variant="success" size="sm" hasDot>
                          {p.status}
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
    </>
  );
}
