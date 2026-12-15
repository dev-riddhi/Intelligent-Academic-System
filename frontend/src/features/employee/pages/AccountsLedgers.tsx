import { useState, useEffect } from 'react';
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
import { employeeApi, type AccountsLedgerItem } from '../api';

export default function AccountsLedgers() {
  const [accounts, setAccounts] = useState<AccountsLedgerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    employeeApi
      .getAccountsLedgers()
      .then((res) => {
        if (res?.data) {
          setAccounts(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load accounts ledgers:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <>
      <PageHeader
        title="General Ledger"
        badge={isLoading ? 'Loading...' : `${accounts.length} Accounts`}
        badgeVariant="emerald"
      />

      <Card>
        <CardHeader
          title="Chart of Accounts"
          actions={<Badge variant="neutral">Ledgers</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="660px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Account</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Category</TableHead>
                  <TableHead align="right" style={{ width: '160px', padding: '12px 16px' }}>Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableLoadingState colSpan={4} message="Loading chart of accounts..." />
                ) : accounts.length === 0 ? (
                  <TableEmptyState title="No chart accounts" description="No ledger accounts recorded." colSpan={4} />
                ) : (
                  accounts.map((a) => (
                    <TableRow key={a.code}>
                      <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{a.code}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '240px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-800 dark:text-zinc-200 font-medium truncate block">{a.name}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">
                          {a.category}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '160px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{a.balance}</span>
                        </div>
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
