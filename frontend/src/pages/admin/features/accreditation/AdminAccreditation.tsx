import { useState, useEffect, useMemo } from 'react';
import { Download } from 'lucide-react';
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
  TableLoadingState,
  PageHeader,
  ListToolbar,
  Pagination,
} from '@/components/common';
import { adminApi, type AdminAccreditationData } from './api';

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

  return (
    <>
      <PageHeader
        title="Accreditation"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => window.print()}
          >
            Export Report
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search criterion code or standard..."
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            ariaLabel: 'Filter by compliance status',
            minWidth: '140px',
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'COMPLIANT', label: 'Compliant' },
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '140px', padding: '12px 16px' }}>Criterion Code</TableHead>
                  <TableHead style={{ minWidth: '320px', padding: '12px 12px' }}>
                    Standard Specification
                  </TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>
                    Compliance
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={3} message="Loading accreditation standards..." />
                ) : paginatedStandards.length === 0 ? (
                  <TableEmptyState title="No accreditation standards found" colSpan={3} />
                ) : (
                  paginatedStandards.map((s) => (
                    <TableRow key={s.code}>
                      <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">
                          {s.code}
                        </Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '320px', padding: '12px 12px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                          {s.title}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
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

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filteredStandards.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </>
  );
}
