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
    <div
      style={{
        width: '100%',
        maxWidth: '1600px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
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
            <Table minWidth="650px">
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
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      <span className="text-xs text-zinc-500 py-6 block font-mono">Loading chart of accounts...</span>
                    </TableCell>
                  </TableRow>
                ) : accounts.length === 0 ? (
                  <TableEmptyState title="No chart accounts" description="No ledger accounts recorded." colSpan={4} />
                ) : (
                  accounts.map((a) => (
                    <TableRow key={a.code}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{a.code}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-800 dark:text-zinc-200 font-medium">{a.name}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">
                          {a.category}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{a.balance}</span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
}
