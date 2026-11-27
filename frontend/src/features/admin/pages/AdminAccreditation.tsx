import { useState, useEffect, useMemo } from 'react';
import { Download, Loader2, Search } from 'lucide-react';
import {
  Button,
  Badge,
  Card,
  CardContent,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
} from '@/components/common';
import { adminApi, type AdminAccreditationData } from '../api';

const PAGE_SIZE = 10;

export default function AdminAccreditation() {
  const [loading, setLoading] = useState(true);
  const [accreditation, setAccreditation] = useState<AdminAccreditationData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let isMounted = true;
    const fetchAccreditation = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getAccreditation();
        if (isMounted && res.data) {
          setAccreditation(res.data);
        }
      } catch (err) {
        console.error('Failed to load accreditation data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAccreditation();
    return () => {
      isMounted = false;
    };
  }, []);

  const standards = accreditation?.standards || [];

  const filteredStandards = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return standards.filter((s) => {
      const matchesSearch =
        !q || s.code.toLowerCase().includes(q) || s.title.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || s.status.toUpperCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [standards, searchTerm, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStandards.length / PAGE_SIZE));
  const paginatedStandards = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredStandards.slice(start, start + PAGE_SIZE);
  }, [filteredStandards, currentPage]);

  const startIndex = filteredStandards.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredStandards.length);

  return (
    <>
      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <h1
          className="text-slate-900 dark:text-white font-bold tracking-tight"
          style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}
        >
          Accreditation
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Download style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={() => window.print()}
        >
          Export Report
        </Button>
      </section>

      <section
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <div
          className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white transition-colors"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            maxWidth: '320px',
            minWidth: 0,
            height: '36px',
            padding: '8px 14px',
            boxSizing: 'border-box',
          }}
        >
          <Search
            className="text-zinc-400 pointer-events-none"
            style={{ width: '14px', height: '14px', flexShrink: 0 }}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search criterion code or standard..."
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '140px', boxSizing: 'border-box' }}
        >
          <option value="All">All Statuses</option>
          <option value="COMPLIANT">Compliant</option>
        </select>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '140px', padding: '12px 16px' }}>Criterion Code</TableHead>
                  <TableHead style={{ minWidth: '320px', padding: '12px 12px' }}>Standard Specification</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Compliance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '32px 0',
                          gap: '8px',
                          boxSizing: 'border-box',
                        }}
                        className="text-zinc-500 text-xs"
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading accreditation standards...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedStandards.length === 0 ? (
                  <TableEmptyState title="No accreditation standards found" colSpan={3} />
                ) : (
                  paginatedStandards.map((s) => (
                    <TableRow key={s.code}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">
                          {s.code}
                        </Badge>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                          {s.title}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <Badge
                          variant={s.status.toUpperCase() === 'COMPLIANT' ? 'success' : 'neutral'}
                          size="sm"
                          hasDot
                        >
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

      <section
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Showing {startIndex}–{endIndex} of {filteredStandards.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', boxSizing: 'border-box' }}>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400" style={{ padding: '0 8px' }}>
            {currentPage} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </section>
    </>
  );
}
