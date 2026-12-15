import { useEffect, useState } from 'react';
import { PageHeader, Card, CardContent, Table, TableContainer, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmptyState } from '@/components/common';
import { employeeApi } from '../api';

export default function TeacherTimetable() {
  const [items, setItems] = useState<Awaited<ReturnType<typeof employeeApi.getTeacherTimetable>>['data']>([]);
  useEffect(() => { employeeApi.getTeacherTimetable().then((r) => setItems(r.data || [])).catch((e) => console.error('Failed to load timetable:', e)); }, []);
  return <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0, boxSizing: 'border-box' }}><PageHeader title="My Timetable" badge={`${items?.length || 0} sessions`} /><Card><CardContent noPadding><TableContainer><Table minWidth="720px"><TableHeader><TableRow isHeader><TableHead style={{ width: '170px' }}>Day / Time</TableHead><TableHead style={{ minWidth: '220px' }}>Subject</TableHead><TableHead style={{ minWidth: '180px' }}>Batch / Semester</TableHead><TableHead style={{ width: '100px' }}>Room</TableHead></TableRow></TableHeader><TableBody>{items?.length ? items.map((x) => <TableRow key={x.id}><TableCell style={{ width: '170px' }}>{x.dayOfWeek} · {x.startTime.slice(0, 5)}–{x.endTime.slice(0, 5)}</TableCell><TableCell style={{ minWidth: '220px' }}>{x.subject?.code} {x.subject?.name}</TableCell><TableCell style={{ minWidth: '180px' }}>{x.batch?.name} · {x.semester?.name}</TableCell><TableCell style={{ width: '100px' }}>{x.roomNumber || 'TBA'}</TableCell></TableRow>) : <TableEmptyState colSpan={4} title="No scheduled sessions" />}</TableBody></Table></TableContainer></CardContent></Card></div>;
}
