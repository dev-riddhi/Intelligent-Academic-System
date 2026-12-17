import { useEffect, useState } from 'react';
import {
  PageHeader,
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
} from '@/components/common';
import { employeeApi } from './api';

export default function TeacherTimetable() {
  const [items, setItems] = useState<Awaited<ReturnType<typeof employeeApi.getTeacherTimetable>>['data']>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeApi.getTeacherTimetable()
      .then((res) => setItems(res.data || []))
      .catch((err) => console.error('Failed to load timetable:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="My Timetable" badge={loading ? 'Loading...' : `${items.length} sessions`} />
      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px' }}>Day / Time</TableHead>
                  <TableHead style={{ minWidth: '220px' }}>Subject</TableHead>
                  <TableHead style={{ minWidth: '180px' }}>Class / Batch</TableHead>
                  <TableHead style={{ width: '100px' }}>Room</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading timetable..." />
                ) : items.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No scheduled sessions" />
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell style={{ width: '200px' }}>
                        {item.dayOfWeek} · {item.startTime.slice(0, 5)}–{item.endTime.slice(0, 5)}
                      </TableCell>
                      <TableCell style={{ minWidth: '220px' }}>
                        <span className="block truncate">{item.subject?.code} {item.subject?.name}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '180px' }}>
                        <span className="block truncate">
                          {item.class?.name} · Sec {item.class?.section} · {item.class?.batch?.name}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '100px' }}>{item.roomNumber || 'TBA'}</TableCell>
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
