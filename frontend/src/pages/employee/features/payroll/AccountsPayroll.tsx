import { useStaffAccess } from '../../provider/StaffAccess';
import { useState, useEffect } from 'react';
import { Banknote, Pencil } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  MetricGrid,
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
  FormField,
  FormStack,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { operationsApiByPortal, type AccountsPayrollItem, type EmployeeSalaryItem } from './api';

export default function AccountsPayroll() {
  const { base, can } = useStaffAccess();
  const { alert: alertDialog } = useDialog();
  const canWrite = can('finance:write');
  const operationsApi = operationsApiByPortal[base];
  const [payroll, setPayroll] = useState<AccountsPayrollItem[]>([]);
  const [salaries, setSalaries] = useState<EmployeeSalaryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [editingEmployee, setEditingEmployee] = useState<EmployeeSalaryItem | null>(null);
  const [salaryInput, setSalaryInput] = useState('');
  const [savingSalary, setSavingSalary] = useState(false);

  const loadPayroll = async () => {
    try {
      setIsLoading(true);
      const [pRes, sRes] = await Promise.allSettled([
        operationsApi.getAccountsPayroll(),
        operationsApi.getPayrollSalaries(),
      ]);
      if (pRes.status === 'fulfilled' && pRes.value?.data) {
        setPayroll(pRes.value.data);
      }
      if (sRes.status === 'fulfilled' && sRes.value?.data) {
        setSalaries(sRes.value.data);
      }
    } catch (err: any) {
      console.warn('Failed to load accounts payroll:', err?.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPayroll();
  }, []);

  const handleSaveSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    const numeric = Number(salaryInput);
    if (Number.isNaN(numeric) || numeric < 0) {
      await alertDialog({
        title: 'Invalid Salary',
        message: 'Please enter a valid non-negative salary amount.',
        variant: 'warning',
      });
      return;
    }
    try {
      setSavingSalary(true);
      await operationsApi.updateEmployeeSalary(editingEmployee.id, numeric);
      setEditingEmployee(null);
      await loadPayroll();
    } catch (err: any) {
      await alertDialog({
        title: 'Update Failed',
        message: err?.message || 'Could not update employee salary.',
        variant: 'danger',
      });
    } finally {
      setSavingSalary(false);
    }
  };

  const totalBeneficiaries = payroll.reduce((sum, item) => sum + (item.beneficiariesCount || 0), 0);

  return (
    <>
      <PageHeader
        title="Payroll"
        badge={isLoading ? 'Loading...' : `${payroll.length} Cycles`}
        badgeVariant="emerald"
      />

      <MetricGrid>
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
          value={payroll[0]?.totalGrossDisbursed || '₹0.00'}
          icon={Banknote}
          trend="Disbursed"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Remitted"
        />
      </MetricGrid>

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
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white block">{p.payPeriod}</span>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 font-mono">{p.disbursementDate}</span>
                      </TableCell>
                      <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{p.totalGrossDisbursed}</span>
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

      <Card>
        <CardHeader
          title="Employee Salaries"
          actions={<Badge variant="neutral">{salaries.length} Staff</Badge>}
        />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Employee</TableHead>
                  <TableHead style={{ minWidth: '150px', padding: '12px 12px' }}>Roles</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Role Salary</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Extra</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Total Salary</TableHead>
                  {canWrite && (
                    <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={canWrite ? 6 : 5} message="Loading employee salaries..." />
                ) : salaries.length === 0 ? (
                  <TableEmptyState title="No employees found" description="Add employees to configure payroll salaries." colSpan={canWrite ? 6 : 5} />
                ) : (
                  salaries.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">{emp.name}</span>
                          <span className="text-[11px] text-zinc-500 truncate">{emp.employeeCode} · {emp.department}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '150px', padding: '12px 12px' }}>
                        {emp.roles && emp.roles.length > 0 ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {emp.roles.map((r) => (
                              <Badge key={r.id} variant="neutral">{r.name}</Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400">No roles</span>
                        )}
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                          ₹{(emp.roleSalary ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
                          ₹{(emp.extraSalary ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">
                          ₹{(emp.totalSalary ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </TableCell>
                      {canWrite && (
                        <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<Pencil style={{ width: '12px', height: '12px' }} />}
                            onClick={() => {
                              setEditingEmployee(emp);
                              setSalaryInput(String(emp.extraSalary ?? 0));
                            }}
                          >
                            Add Extra
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal
        isOpen={Boolean(editingEmployee)}
        onClose={() => setEditingEmployee(null)}
        title={`Extra Salary — ${editingEmployee?.name || ''}`}
      >
        <form onSubmit={handleSaveSalary}>
          <FormStack>
            <div className="text-xs text-zinc-500">
              Role-calculated base: <span className="font-mono font-semibold text-zinc-900 dark:text-white">₹{(editingEmployee?.roleSalary ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <FormField label="Extra / Allowance Amount (₹)" required>
              <Input
                type="number"
                min={0}
                step="0.01"
                required
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
              <Button type="button" variant="secondary" onClick={() => setEditingEmployee(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={savingSalary}>
                {savingSalary ? 'Saving...' : 'Save Salary'}
              </Button>
            </div>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
