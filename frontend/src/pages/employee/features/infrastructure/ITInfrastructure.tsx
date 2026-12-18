import { useStaffAccess } from '../../provider/StaffAccess';
import { useState, useEffect } from 'react';
import { Server, Database, Cpu, Activity, RefreshCw } from 'lucide-react';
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
  Button,
  TableLoadingState,
} from '@/components/common';
import { operationsApiByPortal, type ITInfrastructureData } from '@/api';

export default function ITInfrastructure() {
  const { base } = useStaffAccess();
  const operationsApi = operationsApiByPortal[base];
  const [data, setData] = useState<ITInfrastructureData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = () => {
    setIsLoading(true);
    operationsApi
      .getITInfrastructure()
      .then((res) => {
        if (res?.data) {
          setData(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load IT infrastructure:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatUptime = (sec: number) => {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${d}d ${h}h ${m}m`;
  };

  return (
    <>
      <PageHeader
        title="Infrastructure"
        badge={isLoading ? 'Loading...' : `${data?.database?.status || 'Active'}`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<RefreshCw style={{ width: '13px', height: '13px' }} />}
            onClick={fetchData}
          >
            Probe
          </Button>
        }
      />

      <MetricGrid>
        <MetricCard
          label="Server Uptime"
          value={data ? formatUptime(data.uptimeSeconds) : '—'}
          icon={Server}
          trend={data?.platform || '—'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Runtime"
        />
        <MetricCard
          label="Database Status"
          value={data?.database?.status || '—'}
          icon={Database}
          trend={data?.database ? `${data.database.poolActive} active / ${data.database.poolIdle} idle` : '—'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Pool"
        />
        <MetricCard
          label="Heap Memory"
          value={data ? `${data.memory.heapUsedMb} MB` : '—'}
          icon={Cpu}
          trend={data ? `Total: ${data.memory.heapTotalMb} MB` : '—'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Memory"
        />
        <MetricCard
          label="Query Latency"
          value={data ? `${data.database.averageQueryLatencyMs} ms` : '—'}
          icon={Activity}
          trend="Average"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Database"
        />
      </MetricGrid>

      <Card>
        <CardHeader
          title="Monitored Services"
          actions={<Badge variant="neutral">{data?.services?.length || 0} Services</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="650px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '300px' }}>Service Name</TableHead>
                  <TableHead style={{ width: '170px' }}>Latency</TableHead>
                  <TableHead align="right" style={{ width: '180px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={3} message="Loading service telemetry..." />
                ) : !data?.services || data.services.length === 0 ? (
                  <TableEmptyState colSpan={3} title="No active services" description="No running services probed." />
                ) : (
                  data.services.map((s, idx) => (
                    <TableRow key={idx}>
                      <TableCell style={{ width: '300px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white block">{s.name}</span>
                      </TableCell>
                      <TableCell style={{ width: '170px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{s.latencyMs} ms</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '180px' }}>
                        <Badge variant={s.status === 'HEALTHY' ? 'success' : 'warning'} size="sm" hasDot>
                          {s.status}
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
