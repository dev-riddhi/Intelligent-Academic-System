import { useState, useEffect } from 'react';
import { Download, Loader2 } from 'lucide-react';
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
} from '@/components/common';
import { studentApi, type StudentScheduleData } from '../api';

export default function StudentSchedule() {
  const [loading, setLoading] = useState(true);
  const [scheduleData, setScheduleData] = useState<StudentScheduleData | null>(null);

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

  const flattenedSlots = scheduleData?.weeklySchedule?.flatMap((d) =>
    (d.slots || []).map((slot, sIdx) => ({
      key: `${d.day}-${sIdx}`,
      day: d.day,
      ...slot,
    }))
  ) || [];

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
        title="Schedule"
        badge={scheduleData?.term || 'Academic Term'}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download style={{ width: '13px', height: '13px' }} />}
            onClick={() => window.print()}
          >
            Export PDF
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Weekly Timetable"
          actions={<Badge variant="neutral">{flattenedSlots.length} Sessions</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="700px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Day & Time</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Course</TableHead>
                  <TableHead style={{ width: '170px', padding: '12px 12px' }}>Instructor</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Room</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <div
                        className="text-zinc-500 text-xs"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '40px 16px',
                          gap: '8px',
                          boxSizing: 'border-box',
                        }}
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading schedule...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : flattenedSlots.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No scheduled classes found" />
                ) : (
                  flattenedSlots.map((item) => (
                    <TableRow key={item.key}>
                      <TableCell style={{ width: '170px', padding: '12px 16px' }}>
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
    </div>
  );
}
