import { useState, useEffect } from 'react';
import { Landmark, Building, Layers, Users } from 'lucide-react';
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
import { employeeApi, type DeanOverviewData } from '../api';

export default function DeanWorkspace() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<DeanOverviewData | null>(null);
  const [curriculums, setCurriculums] = useState<any[]>([]);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([employeeApi.getDeanOverview(), employeeApi.getDeanCurriculums()])
      .then(([ovRes, curRes]) => {
        if (!isMounted) return;
        if (ovRes.status === 'fulfilled' && ovRes.value.data) {
          setOverview(ovRes.value.data);
        }
        if (curRes.status === 'fulfilled' && Array.isArray(curRes.value.data)) {
          setCurriculums(curRes.value.data);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const departments = overview?.departments || [];
  const programs = overview?.programs || [];

  return (
    <>
      <PageHeader title="Dean's Office" badge="School Governance" badgeVariant="scholar" />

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
          label="Schools"
          value={loading ? '...' : (overview?.schools?.length ?? 0)}
          icon={Landmark}
          trend="Scoped"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Governance"
        />
        <MetricCard
          label="Departments"
          value={loading ? '...' : departments.length}
          icon={Building}
          trend="Academic Units"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Active"
        />
        <MetricCard
          label="Programs"
          value={loading ? '...' : programs.length}
          icon={Layers}
          trend="Degree Tracks"
          trendDirection="up"
          accentTheme="scholar"
          benchmark="Catalog"
        />
        <MetricCard
          label="Faculty Members"
          value={loading ? '...' : (overview?.facultyCount ?? 0)}
          icon={Users}
          trend="School Staff"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Active"
        />
      </section>

      <Card>
        <CardHeader title="Curriculum Standards" actions={<Badge variant="neutral">{curriculums.length} Curriculums</Badge>} />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '140px', padding: '12px 16px' }}>Version / Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Program</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Total Credits</TableHead>
                  <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading curriculum standards..." />
                ) : curriculums.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No curriculums found" />
                ) : (
                  curriculums.map((c: any) => (
                    <TableRow key={c.id}>
                      <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">{c.version || c.code || c.id.slice(0, 8)}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                          {c.program?.name || c.name || c.programId || '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{c.totalCredits ?? '—'}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                        <Badge variant={c.isActive !== false ? 'success' : 'neutral'} size="sm">
                          {c.isActive !== false ? 'ACTIVE' : 'ARCHIVED'}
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
