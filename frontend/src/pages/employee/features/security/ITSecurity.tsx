import { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, Key, Lock } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  MetricGrid,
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
import { employeeApi, type ITSecurityLog, type ITSecurityData } from './api';

export default function ITSecurity() {
  const [data, setData] = useState<ITSecurityData | null>(null);
  const [logs, setLogs] = useState<ITSecurityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    employeeApi
      .getITSecurity()
      .then((res) => {
        if (res?.data) {
          setData(res.data);
          setLogs(res.data.securityLogs || []);
        }
      })
      .catch((err) => {
        console.warn('Failed to load IT security data:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <>
      <PageHeader
        title="Security"
        badge={data?.firewallStatus || 'Active'}
        badgeVariant="emerald"
      />

      <MetricGrid>
        <MetricCard
          label="MFA Compliance"
          value={isLoading ? '...' : (data?.mfaComplianceRate || '—')}
          icon={Key}
          trend="Staff"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Enforced"
        />
        <MetricCard
          label="FERPA Audit"
          value={isLoading ? '...' : (data?.ferpaComplianceAudit || data?.firewallStatus || '—')}
          icon={Lock}
          trend={data?.tlsVersion || 'TLS'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Firewall"
        />
        <MetricCard
          label="Failed Logins"
          value={isLoading ? '...' : `${data?.failedAuthAttempts24h ?? 0}`}
          icon={ShieldAlert}
          trend="24h Window"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Auth Events"
        />
        <MetricCard
          label="Active Sessions"
          value={isLoading ? '...' : `${data?.activeSessionsCount ?? 0}`}
          icon={ShieldCheck}
          trend="Refresh Tokens"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Unrevoked"
        />
      </MetricGrid>

      <Card>
        <CardHeader
          title="Event Log"
          actions={<Badge variant="neutral">{logs.length} Events</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="760px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Timestamp</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Event</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Identity</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>IP</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={5} message="Loading events..." />
                ) : logs.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No security events" description="No recent incidents recorded." />
                ) : (
                  logs.map((log, idx) => (
                    <TableRow key={idx}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{log.timestamp}</span>
                      </TableCell>
                      <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white">{log.event}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{log.user}</span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{log.ip}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant={log.status === 'SUCCESS' ? 'success' : 'warning'} size="sm" hasDot>
                          {log.status}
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
