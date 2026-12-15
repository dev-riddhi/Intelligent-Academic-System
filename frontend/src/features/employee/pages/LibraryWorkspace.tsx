import { useState, useEffect } from 'react';
import { BookOpen, ArrowRightLeft, ShieldCheck, Plus } from 'lucide-react';
import {
  PageHeader,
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
  Tabs,
  Modal,
  Input,
} from '@/components/common';
import {
  employeeApi,
  type LibraryBookItem,
  type LibraryBorrowingItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

type LibraryTab = 'books' | 'borrowings' | 'clearance';

export default function LibraryWorkspace() {
  const { alert: alertDialog } = useDialog();
  const [activeTab, setActiveTab] = useState<LibraryTab>('books');
  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState<LibraryBookItem[]>([]);
  const [borrowings, setBorrowings] = useState<LibraryBorrowingItem[]>([]);

  const [modalMode, setModalMode] = useState<'book' | 'borrow' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [bookForm, setBookForm] = useState({ isbn: '', title: '', author: '', category: '', totalCopies: '1' });
  const [borrowForm, setBorrowForm] = useState({
    bookId: '',
    borrowerUserId: '',
    dueAt: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
  });

  const [clearanceUserId, setClearanceUserId] = useState('');
  const [clearanceResult, setClearanceResult] = useState<{ cleared: boolean; overdueCount?: number; unpaidFines?: number } | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [bRes, brRes] = await Promise.allSettled([
        employeeApi.getLibraryBooks(),
        employeeApi.getLibraryBorrowings(),
      ]);
      if (bRes.status === 'fulfilled' && Array.isArray(bRes.value.data)) setBooks(bRes.value.data);
      if (brRes.status === 'fulfilled' && Array.isArray(brRes.value.data)) setBorrowings(brRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleReturn = async (id: string) => {
    try {
      await employeeApi.returnLibraryBook(id);
      await fetchAll();
    } catch (err: any) {
      await alertDialog({ title: 'Return Failed', message: err?.message || 'Unable to process return.', variant: 'danger' });
    }
  };

  const handleCheckClearance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clearanceUserId.trim()) return;
    try {
      const res = await employeeApi.getLibraryClearance(clearanceUserId.trim());
      if (res.data) setClearanceResult(res.data);
    } catch (err: any) {
      await alertDialog({ title: 'Check Failed', message: err?.message || 'Unable to verify clearance.', variant: 'danger' });
    }
  };

  return (
    <>
      <PageHeader
        title="Library Management"
        badge="Catalog & Circulation"
        badgeVariant="emerald"
        actions={
          activeTab === 'books' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('book')}>
              Add Book
            </Button>
          ) : activeTab === 'borrowings' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('borrow')}>
              Issue Book
            </Button>
          ) : null
        }
      />

      <Tabs
        tabs={[
          { id: 'books', label: `Catalog (${books.length})`, icon: <BookOpen style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'borrowings', label: `Borrowings (${borrowings.length})`, icon: <ArrowRightLeft style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'clearance', label: 'Clearance Check', icon: <ShieldCheck style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as LibraryTab)}
      />

      {activeTab === 'books' && (
        <Card>
          <CardHeader title="Book Catalog" actions={<Badge variant="neutral">{books.length} Titles</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="700px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '140px', padding: '12px 16px' }}>ISBN</TableHead>
                    <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Title</TableHead>
                    <TableHead style={{ width: '160px', padding: '12px 12px' }}>Author</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Category</TableHead>
                    <TableHead align="right" style={{ width: '90px', padding: '12px 16px' }}>Copies</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading catalog..." />
                  ) : books.length === 0 ? (
                    <TableEmptyState colSpan={5} title="No books in catalog" />
                  ) : (
                    books.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{b.isbn}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{b.title}</span>
                        </TableCell>
                        <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{b.author}</span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <Badge variant="neutral" size="sm">{b.category || 'General'}</Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '90px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{b.availableCopies ?? b.totalCopies}/{b.totalCopies}</span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {activeTab === 'borrowings' && (
        <Card>
          <CardHeader title="Circulation & Returns" actions={<Badge variant="neutral">{borrowings.length} Records</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="720px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Book</TableHead>
                    <TableHead style={{ width: '150px', padding: '12px 12px' }}>Borrower ID</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Due Date</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading borrowings..." />
                  ) : borrowings.length === 0 ? (
                    <TableEmptyState colSpan={5} title="No active borrowings" />
                  ) : (
                    borrowings.map((br) => (
                      <TableRow key={br.id}>
                        <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{br.book?.title || br.bookId}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">{br.borrowerUserId.slice(0, 12)}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{String(br.dueAt).slice(0, 10)}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <Badge variant={br.status === 'RETURNED' ? 'success' : 'warning'} size="sm">{br.status}</Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          {br.status !== 'RETURNED' && (
                            <Button variant="primary" size="sm" onClick={() => handleReturn(br.id)}>
                              Return
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {activeTab === 'clearance' && (
        <Card>
          <CardHeader title="Student Library Clearance Check" />
          <CardContent style={{ gap: '16px' }}>
            <form onSubmit={handleCheckClearance} style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', flexWrap: 'wrap', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
              <div style={{ flex: 1, minWidth: '240px', boxSizing: 'border-box' }}>
                <Input label="Student User ID (UUID)" required value={clearanceUserId} onChange={(e) => setClearanceUserId(e.target.value)} />
              </div>
              <Button type="submit" variant="primary" size="md">Check Clearance</Button>
            </form>

            {clearanceResult && (
              <div className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', boxSizing: 'border-box' }}>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                  {clearanceResult.cleared ? 'Student is cleared for exam admit card issuance.' : 'Clearance blocked due to overdue books or unpaid fines.'}
                </span>
                <Badge variant={clearanceResult.cleared ? 'success' : 'failure'} size="md">
                  {clearanceResult.cleared ? 'CLEARED' : 'BLOCKED'}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Modal
        isOpen={modalMode === 'book'}
        onClose={() => setModalMode(null)}
        title="Add Book to Catalog"
        maxWidth="520px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="lib-book-form" variant="primary" size="md" disabled={isSubmitting}>Add Book</Button>
          </div>
        }
      >
        <form
          id="lib-book-form"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              setIsSubmitting(true);
              await employeeApi.createLibraryBook({
                isbn: bookForm.isbn.trim(),
                title: bookForm.title.trim(),
                author: bookForm.author.trim(),
                category: bookForm.category.trim() || undefined,
                totalCopies: Math.max(1, parseInt(bookForm.totalCopies, 10) || 1),
              });
              setModalMode(null);
              await fetchAll();
            } catch (err: any) {
              await alertDialog({ title: 'Save Failed', message: err?.message || 'Unable to add book.', variant: 'danger' });
            } finally {
              setIsSubmitting(false);
            }
          }}
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="ISBN" required value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} />
          <Input label="Title" required value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} />
          <Input label="Author" required value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} />
          <Input label="Category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} />
          <Input label="Total Copies" type="number" min="1" required value={bookForm.totalCopies} onChange={(e) => setBookForm({ ...bookForm, totalCopies: e.target.value })} />
        </form>
      </Modal>

      <Modal
        isOpen={modalMode === 'borrow'}
        onClose={() => setModalMode(null)}
        title="Issue Book"
        maxWidth="480px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="lib-borrow-form" variant="primary" size="md" disabled={isSubmitting}>Issue</Button>
          </div>
        }
      >
        <form
          id="lib-borrow-form"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              setIsSubmitting(true);
              await employeeApi.borrowLibraryBook({
                bookId: borrowForm.bookId.trim(),
                borrowerUserId: borrowForm.borrowerUserId.trim(),
                dueAt: borrowForm.dueAt,
              });
              setModalMode(null);
              await fetchAll();
            } catch (err: any) {
              await alertDialog({ title: 'Issue Failed', message: err?.message || 'Unable to issue book.', variant: 'danger' });
            } finally {
              setIsSubmitting(false);
            }
          }}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="Book ID (UUID)" required value={borrowForm.bookId} onChange={(e) => setBorrowForm({ ...borrowForm, bookId: e.target.value })} />
          <Input label="Borrower User ID (UUID)" required value={borrowForm.borrowerUserId} onChange={(e) => setBorrowForm({ ...borrowForm, borrowerUserId: e.target.value })} />
          <Input label="Due Date" type="date" required value={borrowForm.dueAt} onChange={(e) => setBorrowForm({ ...borrowForm, dueAt: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
