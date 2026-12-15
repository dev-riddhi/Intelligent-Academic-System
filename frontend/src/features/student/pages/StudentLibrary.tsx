import { useState, useEffect } from 'react';
import { Library, ShieldCheck } from 'lucide-react';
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
} from '@/components/common';
import { studentApi, type StudentLibraryStatusData } from '../api';

export default function StudentLibrary() {
  const [data, setData] = useState<StudentLibraryStatusData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    studentApi
      .getLibrary()
      .then((res) => {
        if (isMounted && res?.data) setData(res.data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const borrowings = data?.borrowings || [];

  return (
    <>
      <PageHeader
        title="Library"
        badge={loading ? 'Loading...' : data?.cleared ? 'Cleared' : 'Hold / Overdue'}
        badgeVariant={data?.cleared ? 'emerald' : 'gold'}
      />

      <Card>
        <CardHeader
          title="Circulation & Clearance"
          actions={
            <Badge
              variant={data?.cleared ? 'success' : 'warning'}
              icon={<ShieldCheck style={{ width: '11px', height: '11px', flexShrink: 0 }} />}
            >
              {data?.cleared ? 'Library Cleared' : 'Pending Returns'}
            </Badge>
          }
        />
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ minWidth: '220px', padding: '12px 16px' }}>Book</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Due Date</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Returned</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 12px' }}>Fine</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading library records..." />
                ) : borrowings.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No library borrowings" description="You have no active or past library borrowings." />
                ) : (
                  borrowings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell style={{ minWidth: '220px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                          <Library style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-400" />
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{b.book?.title || 'Book'}</span>
                            <span className="font-mono text-[10px] text-zinc-500 truncate block">{b.book?.isbn || '—'}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{String(b.dueAt).slice(0, 10)}</span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{b.returnedAt ? String(b.returnedAt).slice(0, 10) : '—'}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          ${(Number(b.fineAmount) || 0).toFixed(2)}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant={b.status === 'RETURNED' ? 'success' : 'warning'} size="sm">{b.status}</Badge>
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
