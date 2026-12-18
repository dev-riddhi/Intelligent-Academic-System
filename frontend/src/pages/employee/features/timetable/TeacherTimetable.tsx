import { useEffect, useState } from 'react';
import {
  Button,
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

const WEEK_DAYS = [
  { key: 'MONDAY', label: 'MON' },
  { key: 'TUESDAY', label: 'TUE' },
  { key: 'WEDNESDAY', label: 'WED' },
  { key: 'THURSDAY', label: 'THU' },
  { key: 'FRIDAY', label: 'FRI' },
  { key: 'SATURDAY', label: 'SAT' },
  { key: 'SUNDAY', label: 'SUN' },
];

const PERIODS = [
  { label: '1st', timeLabel: '8:00–9:00', start: '08:00' },
  { label: '2nd', timeLabel: '9:00–10:00', start: '09:00' },
  { label: '3rd', timeLabel: '10:00–11:00', start: '10:00' },
  { label: '4th', timeLabel: '11:00–12:00', start: '11:00' },
  { label: '5th', timeLabel: '12:00–1:00', start: '12:00' },
  { label: '6th', timeLabel: '1:00–2:00', start: '13:00' },
  { label: '7th', timeLabel: '2:00–3:00', start: '14:00' },
  { label: '8th', timeLabel: '3:00–4:00', start: '15:00' },
  { label: '9th', timeLabel: '4:00–5:00', start: '16:00' },
];

export default function TeacherTimetable() {
  const [items, setItems] = useState<Awaited<ReturnType<typeof employeeApi.getTeacherTimetable>>['data']>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    employeeApi.getTeacherTimetable()
      .then((res) => setItems(res.data || []))
      .catch((err) => console.error('Failed to load timetable:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="My Timetable"
        badge={loading ? 'Loading...' : `${items.length} sessions`}
        actions={(
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              size="sm"
              variant={viewMode === 'grid' ? 'primary' : 'secondary'}
              onClick={() => setViewMode('grid')}
            >
              Weekly Grid
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'primary' : 'secondary'}
              onClick={() => setViewMode('list')}
            >
              List View
            </Button>
          </div>
        )}
      />
      <Card>
        <CardContent noPadding>
          {viewMode === 'grid' ? (
            <TableContainer>
              <Table minWidth="1050px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '64px', textAlign: 'center' }}>Day</TableHead>
                    {PERIODS.map((period) => (
                      <TableHead key={period.start} style={{ minWidth: '104px', textAlign: 'center' }}>
                        <div>{period.label}</div>
                        <div className="text-[10px] font-normal text-zinc-500">{period.timeLabel}</div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={PERIODS.length + 1} message="Loading timetable..." />
                  ) : items.length === 0 ? (
                    <TableEmptyState colSpan={PERIODS.length + 1} title="No scheduled sessions" />
                  ) : (
                    WEEK_DAYS.map((day) => (
                      <TableRow key={day.key}>
                        <TableCell style={{ width: '64px', textAlign: 'center' }} className="font-semibold">{day.label}</TableCell>
                        {PERIODS.map((period) => {
                          const slot = items.find(
                            (item) => item.dayOfWeek === day.key && item.startTime.slice(0, 5) === period.start
                          );
                          return (
                            <TableCell
                              key={`${day.key}-${period.start}`}
                              className="border border-zinc-200 dark:border-zinc-800"
                              style={{ minWidth: '104px', height: '76px', padding: '6px', verticalAlign: 'top' }}
                            >
                              {slot ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                                  <span className="truncate text-[10px] font-bold">
                                    {slot.subject?.code || slot.subject?.name}
                                  </span>
                                  <span className="truncate text-[10px]">
                                    {slot.class?.name} · Sec {slot.class?.section}
                                  </span>
                                  <span className="truncate text-[9px] text-zinc-500">
                                    {slot.batch?.name || slot.class?.batch?.name}
                                    {slot.semester?.name ? ` · ${slot.semester.name}` : ''}
                                  </span>
                                  <span className="truncate text-[9px] text-zinc-500">{slot.roomNumber || 'Room TBA'}</span>
                                </div>
                              ) : (
                                <div className="pt-4 text-center text-xs text-zinc-400">—</div>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <TableContainer>
              <Table minWidth="760px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '200px' }}>Day / Time</TableHead>
                    <TableHead style={{ minWidth: '220px' }}>Subject</TableHead>
                    <TableHead style={{ minWidth: '220px' }}>Batch / Class / Semester</TableHead>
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
                        <TableCell style={{ minWidth: '220px' }}>
                          <span className="block truncate">
                            {item.batch?.name || item.class?.batch?.name} · {item.class?.name} (Sec {item.class?.section})
                            {item.semester?.name ? ` · ${item.semester.name}` : ''}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '100px' }}>{item.roomNumber || 'TBA'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </>
  );
}
