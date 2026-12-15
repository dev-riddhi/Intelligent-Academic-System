import { useState, useEffect } from 'react';
import { CalendarCheck } from 'lucide-react';
import {
  PageHeader,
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
  Input,
  Select,
} from '@/components/common';
import { adminApi, type AdminUserItem } from '../api';

type EmpAttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'ON_LEAVE' | 'WFH';

export default function AdminEmployeeAttendance() {
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<AdminUserItem[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, EmpAttendanceStatus>>({});

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    adminApi
      .getUsers({ role: 'employee', limit: 100 })
      .then((res) => {
        if (!isMounted || !Array.isArray(res.data)) return;
        setEmployees(res.data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const statusOptions = [
    { value: 'PRESENT', label: 'PRESENT' },
    { value: 'ABSENT', label: 'ABSENT' },
    { value: 'HALF_DAY', label: 'HALF_DAY' },
    { value: 'ON_LEAVE', label: 'ON_LEAVE' },
    { value: 'WFH', label: 'WFH' },
  ];

  return (
    <>
      <PageHeader
        title="Employee Attendance"
        badge="HR & Staff Register"
        badgeVariant="emerald"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', boxSizing: 'border-box' }}>
            <Input
              type="date"
              inputSize="sm"
              fullWidth={false}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
        }
      />

      <Card>
        <CardHeader
          title={`Staff Attendance — ${selectedDate}`}
          actions={
            <Badge variant="neutral" icon={<CalendarCheck style={{ width: '11px', height: '11px', flexShrink: 0 }} />}>
              {employees.length} Staff
            </Badge>
          }
        />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="740px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '210px', padding: '12px 16px' }}>Employee</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '170px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading employees..." />
                ) : employees.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No employees found" />
                ) : (
                  employees.map((emp) => {
                    const status = attendanceMap[emp.id] || 'PRESENT';
                    return (
                      <TableRow key={emp.id}>
                        <TableCell style={{ width: '210px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                              {emp.name || `${emp.firstName} ${emp.lastName}`.trim()}
                            </span>
                            <span className="font-mono text-[11px] text-zinc-500 truncate block">{emp.email}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{emp.employeeCode || '—'}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{emp.department || '—'}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '170px', padding: '12px 16px' }}>
                          <Select
                            size="sm"
                            value={status}
                            onChange={(val) =>
                              setAttendanceMap((prev) => ({ ...prev, [emp.id]: val as EmpAttendanceStatus }))
                            }
                            options={statusOptions}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
}
