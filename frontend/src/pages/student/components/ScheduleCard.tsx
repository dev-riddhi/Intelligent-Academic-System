import {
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
import type { StudentScheduleData } from '../api';

interface ScheduleCardProps {
  schedule: StudentScheduleData | null;
  loading: boolean;
  summary?: boolean;
}

export function ScheduleCard({ schedule, loading, summary = false }: ScheduleCardProps) {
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
          <Badge variant="neutral">
            {summary ? schedule?.term || 'Current Term' : `${slots.length} Sessions`}
          </Badge>
        }
      />

      <CardContent noPadding>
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
      </CardContent>
    </Card>
  );
}
