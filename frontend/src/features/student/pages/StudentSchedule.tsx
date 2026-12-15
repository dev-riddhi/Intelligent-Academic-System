import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import {
  PageHeader,
  Button,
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
import { studentApi, type StudentScheduleData } from '../api';

export default function StudentSchedule() {
  const [loading, setLoading] = useState(true);
  const [scheduleData, setScheduleData] = useState<StudentScheduleData | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('ALL');

  useEffect(() => {
    let isMounted = true;
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getSchedule();
        if (isMounted && res.data) {
          setScheduleData(res.data);
        }
      } catch (err) {
        console.error('Failed to load student schedule:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSchedule();
    return () => {
      isMounted = false;
    };
  }, []);

  const days = scheduleData?.weeklySchedule || [];
  const flattenedSlots = days.flatMap((d) =>
    (d.slots || []).map((slot, sIdx) => ({
      key: `${d.day}-${sIdx}`,
      day: d.day,
      ...slot,
    }))
  );

  const visibleSlots =
    selectedDay === 'ALL'
      ? flattenedSlots
      : flattenedSlots.filter((item) => item.day === selectedDay);

  return (
    <>
      <PageHeader
        title="Schedule"
        badge={scheduleData?.term || 'Academic Term'}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={() => window.print()}
          >
            Export PDF
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Weekly Timetable"
          actions={
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', minWidth: 0 }}>
              <Button
                variant={selectedDay === 'ALL' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setSelectedDay('ALL')}
              >
                All ({flattenedSlots.length})
              </Button>
              {days.map((d) => (
                <Button
                  key={d.day}
                  variant={selectedDay === d.day ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedDay(d.day)}
                >
                  {d.day.slice(0, 3)}
                </Button>
              ))}
            </div>
          }
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="700px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Day & Time</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Course</TableHead>
                  <TableHead style={{ width: '160px', padding: '12px 12px' }}>Instructor</TableHead>
                  <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Room</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading schedule..." />
                ) : visibleSlots.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No scheduled classes found" />
                ) : (
                  visibleSlots.map((item) => (
                    <TableRow key={item.key}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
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
                          {item.type && (
                            <span style={{ flexShrink: 0 }}>
                              <Badge variant="neutral" size="sm">
                                {item.type}
                              </Badge>
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{item.instructor}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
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
    </>
  );
}
