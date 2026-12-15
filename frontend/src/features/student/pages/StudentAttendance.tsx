import { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, Clock, AlertTriangle, ChevronRight } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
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
import {
  studentApi,
  type StudentAttendanceData,
  type StudentAttendanceSemesterDetail,
  type StudentAttendanceSubjectBreakdown,
} from '../api';

export default function StudentAttendance() {
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [data, setData] = useState<StudentAttendanceData | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);
  const [semesterDetail, setSemesterDetail] = useState<StudentAttendanceSemesterDetail | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<StudentAttendanceSubjectBreakdown | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getAttendance();
        if (isMounted && res.data) {
          setData(res.data);
          const initialSem =
            res.data.currentSemester ||
            res.data.semesters?.[0]?.semester ||
            null;
          setSelectedSemester(initialSem);
        }
      } catch (err) {
        console.error('Failed to load student attendance:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAttendance();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedSemester === null) return;
    let isMounted = true;
    setSelectedSubject(null);

    const fetchSemesterDetail = async () => {
      try {
        setDetailLoading(true);
        const res = await studentApi.getAttendanceBySemester(selectedSemester);
        if (isMounted && res.data) {
          setSemesterDetail(res.data);
          if (res.data.subjects && res.data.subjects.length > 0) {
            setSelectedSubject(res.data.subjects[0]);
          }
        }
      } catch (err) {
        console.error(`Failed to load semester ${selectedSemester} attendance:`, err);
        if (isMounted) setSemesterDetail(null);
      } finally {
        if (isMounted) setDetailLoading(false);
      }
    };

    fetchSemesterDetail();
    return () => {
      isMounted = false;
    };
  }, [selectedSemester]);

  const overall = data?.overall;
  const semesters = data?.semesters || [];
  const subjects = semesterDetail?.subjects || [];

  return (
    <>
      <PageHeader
        title="Attendance"
        badge={overall ? `Overall: ${overall.percentage}%` : 'Attendance'}
        badgeVariant={overall && overall.percentage >= 75 ? 'emerald' : 'gold'}
      />

      <section
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <MetricCard
          label="Overall Rate"
          value={loading ? '...' : (overall ? `${overall.percentage}%` : '—')}
          icon={CalendarCheck}
          trend={overall ? `${overall.attended} / ${overall.totalClasses} Attended` : '—'}
          trendDirection={overall && overall.percentage >= 75 ? 'up' : 'neutral'}
          accentTheme="emerald"
          benchmark={`Semester ${data?.currentSemester ?? '—'}`}
        />
        <MetricCard
          label="Present"
          value={loading ? '...' : `${overall?.present ?? 0}`}
          icon={CheckCircle2}
          trend={overall ? `${overall.excused} Excused` : 'Recorded'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Sessions"
        />
        <MetricCard
          label="Late"
          value={loading ? '...' : `${overall?.late ?? 0}`}
          icon={Clock}
          trend="Tardy"
          trendDirection="neutral"
          accentTheme="gold"
          benchmark="Recorded"
        />
        <MetricCard
          label="Absences"
          value={loading ? '...' : `${overall?.absent ?? 0}`}
          icon={AlertTriangle}
          trend="Missed"
          trendDirection={overall && overall.absent > 0 ? 'down' : 'neutral'}
          accentTheme="scholar"
          benchmark="Recorded"
        />
      </section>

      {semesters.length > 0 && (
        <Card>
          <CardHeader
            title="Semesters"
            actions={<Badge variant="neutral">{semesters.length} Terms</Badge>}
          />
          <CardContent>
            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(170px, 100%), 1fr))',
                gap: '10px',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {semesters.map((sem) => {
                const isSelected = selectedSemester === sem.semester;
                return (
                  <button
                    key={sem.semester}
                    type="button"
                    onClick={() => setSelectedSemester(sem.semester)}
                    className={`rounded border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-black dark:border-white bg-zinc-100 dark:bg-zinc-800/80'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-zinc-400 dark:hover:border-zinc-600 hover:-translate-y-0.5'
                    }`}
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                        Semester {sem.semester}
                      </span>
                      <Badge variant={sem.isUpcoming ? 'neutral' : (sem.percentage !== null && sem.percentage >= 75 ? 'success' : 'warning')} size="sm">
                        {sem.isUpcoming ? 'Upcoming' : `${sem.percentage ?? 0}%`}
                      </Badge>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500 truncate">
                      {sem.isUpcoming ? '—' : `${sem.attended ?? 0} / ${sem.totalClasses ?? 0} classes`}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader
          title={selectedSemester ? `Semester ${selectedSemester} Subject Breakdown` : 'Subject Breakdown'}
          actions={
            semesterDetail ? (
              <Badge variant={semesterDetail.isUpcoming ? 'neutral' : 'success'}>
                {semesterDetail.isUpcoming ? 'Upcoming Term' : `${semesterDetail.percentage ?? 0}%`}
              </Badge>
            ) : null
          }
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '110px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Credits</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Attended</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Rate</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Sessions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading || detailLoading ? (
                  <TableLoadingState colSpan={6} message="Loading semester attendance..." />
                ) : semesterDetail?.isUpcoming ? (
                  <TableEmptyState colSpan={6} title="Upcoming semester" description="No attendance sessions recorded for this semester yet." />
                ) : subjects.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No attendance records logged" />
                ) : (
                  subjects.map((subj) => {
                    const isActive = selectedSubject?.subjectId === subj.subjectId;
                    return (
                      <TableRow key={subj.subjectId}>
                        <TableCell style={{ width: '110px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{subj.subjectCode}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{subj.subjectName}</span>
                            <span style={{ flexShrink: 0 }}>
                              <Badge variant="neutral" size="sm">{subj.subjectType}</Badge>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{subj.credits}</span>
                        </TableCell>
                        <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {subj.attended} / {subj.totalCount}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                          <Badge variant={subj.percentage >= 75 ? 'success' : 'warning'} size="sm">
                            {subj.percentage}%
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                          <Button
                            variant={isActive ? 'primary' : 'ghost'}
                            size="sm"
                            rightIcon={<ChevronRight style={{ width: '12px', height: '12px', flexShrink: 0 }} />}
                            onClick={() => setSelectedSubject(subj)}
                          >
                            Log ({subj.records?.length || 0})
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {selectedSubject && (
        <Card>
          <CardHeader
            title={`${selectedSubject.subjectCode} — ${selectedSubject.subjectName} Session Log`}
            actions={<Badge variant="neutral">{selectedSubject.records.length} Entries</Badge>}
          />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="580px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '150px', padding: '12px 16px' }}>Date</TableHead>
                    <TableHead style={{ minWidth: '250px', padding: '12px 12px' }}>Remarks</TableHead>
                    <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedSubject.records.length === 0 ? (
                    <TableEmptyState colSpan={3} title="No session entries" />
                  ) : (
                    selectedSubject.records.map((rec) => {
                      const statusUpper = rec.status.toUpperCase();
                      return (
                        <TableRow key={rec.id}>
                          <TableCell style={{ width: '150px', padding: '12px 16px' }}>
                            <span className="font-mono text-xs text-zinc-900 dark:text-white">
                              {rec.date ? new Date(rec.date).toLocaleDateString() : '—'}
                            </span>
                          </TableCell>
                          <TableCell style={{ minWidth: '250px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                                {rec.remarks || '—'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                            <Badge
                              variant={
                                statusUpper === 'PRESENT'
                                  ? 'success'
                                  : statusUpper === 'LATE'
                                    ? 'warning'
                                    : statusUpper === 'ABSENT'
                                      ? 'failure'
                                      : 'neutral'
                              }
                              size="sm"
                              hasDot
                            >
                              {statusUpper}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </>
  );
}
