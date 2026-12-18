import { useState } from 'react';
import {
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
} from '@/components/common';
import type { StudentScheduleData } from '../api';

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

interface ScheduleCardProps {
  schedule: StudentScheduleData | null;
  loading: boolean;
  summary?: boolean;
}

export function ScheduleCard({ schedule, loading, summary = false }: ScheduleCardProps) {
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>(summary ? 'list' : 'calendar');
  const slots = schedule?.weeklySchedule?.flatMap((day) =>
    (day.slots || []).map((slot, index) => ({
      key: `${day.day}-${index}`,
      day: day.day,
      ...slot,
    }))
  ) || [];

  return (
    <Card>
      <CardHeader
        title={summary ? 'Weekly Classes' : 'Weekly Timetable'}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {!summary && (
              <>
                <Button
                  size="sm"
                  variant={viewMode === 'calendar' ? 'primary' : 'secondary'}
                  onClick={() => setViewMode('calendar')}
                >
                  Weekly Calendar
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === 'list' ? 'primary' : 'secondary'}
                  onClick={() => setViewMode('list')}
                >
                  List View
                </Button>
              </>
            )}
            <Badge variant="neutral">
              {summary ? schedule?.term || 'Current Term' : `${slots.length} Sessions`}
            </Badge>
          </div>
        }
      />

      <CardContent noPadding>
        {!summary && viewMode === 'calendar' ? (
          <TableContainer>
            <Table minWidth="780px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '48px', padding: '6px 4px', textAlign: 'center' }}>Day</TableHead>
                  {PERIODS.map((period) => (
                    <TableHead key={period.start} style={{ minWidth: '76px', padding: '6px 4px', textAlign: 'center' }}>
                      <div className="text-[11px]">{period.label}</div>
                      <div className="text-[9px] font-normal text-zinc-500">{period.timeLabel}</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={PERIODS.length + 1} message="Loading weekly calendar..." />
                ) : slots.length === 0 ? (
                  <TableEmptyState colSpan={PERIODS.length + 1} title="No scheduled classes found" />
                ) : (
                  WEEK_DAYS.map((day) => (
                    <TableRow key={day.key}>
                      <TableCell style={{ width: '48px', padding: '4px', textAlign: 'center' }} className="text-[11px] font-semibold">
                        {day.label}
                      </TableCell>
                      {PERIODS.map((period) => {
                        const slot = slots.find(
                          (item) => item.day === day.key && item.time.slice(0, 5) === period.start
                        );
                        return (
                          <TableCell
                            key={`${day.key}-${period.start}`}
                            className="border border-zinc-200 dark:border-zinc-800"
                            style={{ minWidth: '76px', height: '54px', padding: '4px', verticalAlign: 'top' }}
                          >
                            {slot ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                                <span className="truncate text-[9px] font-bold text-zinc-900 dark:text-white">
                                  {slot.course}
                                </span>
                                <span className="truncate text-[9px] text-zinc-700 dark:text-zinc-300">
                                  {slot.instructor}
                                </span>
                                <span className="truncate text-[8px] text-zinc-500">
                                  {slot.room || 'Room TBA'}
                                </span>
                              </div>
                            ) : (
                              <div className="pt-2 text-center text-[10px] text-zinc-400">—</div>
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
          <Table minWidth="880px">
            <TableHeader>
              <TableRow isHeader>
                <TableHead style={{ width: '200px', padding: '12px 16px' }}>Day & Time</TableHead>
                <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Course</TableHead>
                <TableHead style={{ width: '150px', padding: '12px 12px' }}>Class</TableHead>
                <TableHead style={{ width: '170px', padding: '12px 12px' }}>Instructor</TableHead>
                <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Room</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableLoadingState colSpan={5} message="Loading schedule..." />
              ) : slots.length === 0 ? (
                <TableEmptyState colSpan={5} title="No scheduled classes found" />
              ) : (
                slots.map((item) => (
                  <TableRow key={item.key}>
                    <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                        <span style={{ flexShrink: 0 }}>
                          <Badge variant="neutral" size="sm">
                            {item.day.slice(0, 3)}
                          </Badge>
                        </span>
                        <span className="text-xs text-zinc-600 dark:text-zinc-300 font-mono truncate">{item.time}</span>
                      </div>
                    </TableCell>
                    <TableCell style={{ minWidth: '240px', padding: '12px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{item.course}</span>
                        {!summary && item.type && (
                          <span style={{ flexShrink: 0 }}>
                            <Badge variant="neutral" size="sm">
                              {item.type}
                            </Badge>
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                      <span className="text-xs text-zinc-700 dark:text-zinc-300">{item.className}</span>
                    </TableCell>
                    <TableCell style={{ width: '170px', padding: '12px 12px' }}>
                      <div style={{ minWidth: 0, overflow: 'hidden' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{item.instructor}</span>
                      </div>
                    </TableCell>
                    <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                      <Badge variant="neutral" size="sm">
                        {item.room}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        )}
      </CardContent>
    </Card>
  );
}
