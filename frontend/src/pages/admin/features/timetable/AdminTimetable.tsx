import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useEffect, useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  FormField,
  FormStack,
  ListToolbar,
  Modal,
  ModalFooter,
  Notice,
  PageHeader,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableEmptyState,
  TableHeader,
  TableHead,
  TableLoadingState,
  TableRow,
} from '@/components/common';
import {
  adminApi,
  type AdminAcademicYearItem,
  type AdminBatchItem,
  type AdminClassItem,
  type AdminCourseItem,
  type AdminProgramItem,
  type AdminRoomItem,
  type AdminSemesterItem,
  type AdminTimetableItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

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
  { label: '1st', timeLabel: '8:00–9:00', start: '08:00', end: '09:00' },
  { label: '2nd', timeLabel: '9:00–10:00', start: '09:00', end: '10:00' },
  { label: '3rd', timeLabel: '10:00–11:00', start: '10:00', end: '11:00' },
  { label: '4th', timeLabel: '11:00–12:00', start: '11:00', end: '12:00' },
  { label: '5th', timeLabel: '12:00–1:00', start: '12:00', end: '13:00' },
  { label: '6th', timeLabel: '1:00–2:00', start: '13:00', end: '14:00' },
  { label: '7th', timeLabel: '2:00–3:00', start: '14:00', end: '15:00' },
  { label: '8th', timeLabel: '3:00–4:00', start: '15:00', end: '16:00' },
  { label: '9th', timeLabel: '4:00–5:00', start: '16:00', end: '17:00' },
];

const DAYS = WEEK_DAYS.map((day) => day.key);
const emptyForm = {
  classId: '',
  batchId: '',
  semesterId: '',
  subjectId: '',
  facultyId: '',
  dayOfWeek: 'MONDAY',
  startTime: '09:00',
  endTime: '10:00',
  roomId: '',
  roomNumber: '',
};

export default function AdminTimetable() {
  const { can } = useStaffAccess();
  const canWrite = can('academics:write');
  const { confirm } = useDialog();
  const [items, setItems] = useState<AdminTimetableItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [rooms, setRooms] = useState<AdminRoomItem[]>([]);
  const [courses, setCourses] = useState<AdminCourseItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; departmentId?: string; name: string; code: string }>>([]);
  const [teachers, setTeachers] = useState<
    Array<{ id: string; departmentId?: string; designation: string; department?: { id: string; name: string; code: string } | null; user?: { firstName: string; lastName: string } }>
  >([]);
  const [classId, setClassId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [weeklyGridOpen, setWeeklyGridOpen] = useState(false);
  const [wizardYearId, setWizardYearId] = useState('');
  const [wizardProgramId, setWizardProgramId] = useState('');
  const [wizardBatchId, setWizardBatchId] = useState('');
  const [wizardClassId, setWizardClassId] = useState('');
  const [wizardSemesterId, setWizardSemesterId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [programFilter, setProgramFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');
    const [
      classResult,
      timetableResult,
      subjectResult,
      teacherResult,
      courseResult,
      yearResult,
      programResult,
      batchResult,
      semesterResult,
      roomResult,
    ] = await Promise.allSettled([
      adminApi.getClasses(),
      adminApi.getTimetables(),
      adminApi.getTimetableSubjects(),
      adminApi.getTimetableTeachers(),
      adminApi.getCourses(),
      adminApi.getYears(),
      adminApi.getPrograms(),
      adminApi.getBatches(),
      adminApi.getSemesters(),
      adminApi.getRooms(),
    ]);

    if (classResult.status === 'fulfilled') {
      setClasses(classResult.value.data);
      setClassId((current) => classResult.value.data.some((item) => item.id === current)
        ? current
        : classResult.value.data[0]?.id || '');
    }
    if (timetableResult.status === 'fulfilled') setItems(timetableResult.value.data);
    if (subjectResult.status === 'fulfilled') setSubjects(subjectResult.value.data);
    if (teacherResult.status === 'fulfilled') setTeachers(teacherResult.value.data);
    if (courseResult.status === 'fulfilled') setCourses(courseResult.value.data);
    if (yearResult.status === 'fulfilled') setYears(yearResult.value.data);
    if (programResult.status === 'fulfilled') setPrograms(programResult.value.data);
    if (batchResult.status === 'fulfilled') setBatches(batchResult.value.data);
    if (semesterResult.status === 'fulfilled') setSemesters(semesterResult.value.data);
    if (roomResult.status === 'fulfilled') setRooms(roomResult.value.data);

    const failures = [
      classResult.status === 'rejected' && 'classes',
      timetableResult.status === 'rejected' && 'timetable',
      subjectResult.status === 'rejected' && 'subjects',
      teacherResult.status === 'rejected' && 'teachers',
      courseResult.status === 'rejected' && 'courses',
    ].filter(Boolean);
    if (failures.length) setLoadError(`Could not load ${failures.join(', ')}.`);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const selectedClass = classes.find((item) => item.id === classId);
  const formClass = classes.find((item) => item.id === form.classId);
  const subjectCodes = useMemo(() => new Set(subjects.map((subject) => subject.code)), [subjects]);

  const wizardPrograms = useMemo(() => {
    if (!wizardYearId) return [];
    const programIds = new Set(batches.filter((b) => b.academicYearId === wizardYearId).map((b) => b.programId));
    return programs.filter((p) => programIds.has(p.id));
  }, [wizardYearId, batches, programs]);

  const wizardBatches = useMemo(
    () => batches.filter((b) => b.academicYearId === wizardYearId && b.programId === wizardProgramId),
    [batches, wizardYearId, wizardProgramId]
  );

  const wizardClasses = useMemo(
    () => classes.filter((c) => c.batchId === wizardBatchId),
    [classes, wizardBatchId]
  );

  const wizardSemesters = useMemo(
    () => semesters.filter((s) => s.batchId === wizardBatchId),
    [semesters, wizardBatchId]
  );

  const wizardGridItems = useMemo(
    () => items.filter((item) => (
      item.classId === wizardClassId
      && (!wizardBatchId || !item.batchId || item.batchId === wizardBatchId)
      && (!wizardSemesterId || !item.semesterId || item.semesterId === wizardSemesterId)
    )),
    [items, wizardClassId, wizardBatchId, wizardSemesterId]
  );

  const wizardYear = years.find((y) => y.id === wizardYearId);
  const wizardProgram = programs.find((p) => p.id === wizardProgramId);
  const wizardBatch = batches.find((b) => b.id === wizardBatchId);
  const wizardClass = classes.find((c) => c.id === wizardClassId);
  const wizardSemester = semesters.find((s) => s.id === wizardSemesterId);

  const groupedTimetables = useMemo(() => {
    const groups = new Map<string, {
      key: string;
      yearId: string;
      yearName: string;
      programId: string;
      programLabel: string;
      batchId: string;
      batchName: string;
      classId: string;
      classLabel: string;
      semesterId: string;
      semesterLabel: string;
      sessionCount: number;
    }>();

    for (const item of items) {
      const cls = classes.find((c) => c.id === item.classId);
      const bId = item.batchId || cls?.batchId || '';
      const batch = batches.find((b) => b.id === bId);
      const progId = batch?.programId || cls?.batch?.program?.id || '';
      const prog = programs.find((p) => p.id === progId);
      const yrId = batch?.academicYearId || '';
      const yr = years.find((y) => y.id === yrId);
      const semId = item.semesterId || '';
      const sem = semesters.find((s) => s.id === semId) || item.semester;

      const key = `${bId}::${item.classId}::${semId}`;
      const existing = groups.get(key);
      if (existing) {
        existing.sessionCount += 1;
      } else {
        groups.set(key, {
          key,
          yearId: yrId,
          yearName: yr?.name || '—',
          programId: progId,
          programLabel: prog ? `${prog.name} (${prog.code})` : (cls?.batch?.program?.name || '—'),
          batchId: bId,
          batchName: batch?.name || item.batch?.name || cls?.batch?.name || '—',
          classId: item.classId,
          classLabel: cls ? `${cls.name} · Sec ${cls.section}` : (item.class ? `${item.class.name} · Sec ${item.class.section}` : '—'),
          semesterId: semId,
          semesterLabel: sem?.name || 'All Semesters',
          sessionCount: 1,
        });
      }
    }

    return Array.from(groups.values()).filter((g) => {
      if (programFilter !== 'All' && g.programId !== programFilter) return false;
      if (batchFilter !== 'All' && g.batchId !== batchFilter) return false;
      if (classFilter !== 'All' && g.classId !== classFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          g.programLabel.toLowerCase().includes(q)
          || g.batchName.toLowerCase().includes(q)
          || g.classLabel.toLowerCase().includes(q)
          || g.semesterLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, classes, batches, programs, years, semesters, programFilter, batchFilter, classFilter, searchTerm]);

  const openGroupGrid = (group: {
    yearId: string;
    programId: string;
    batchId: string;
    classId: string;
    semesterId: string;
  }) => {
    setWizardYearId(group.yearId);
    setWizardProgramId(group.programId);
    setWizardBatchId(group.batchId);
    setWizardClassId(group.classId);
    setWizardSemesterId(group.semesterId);
    setClassId(group.classId);
    setWeeklyGridOpen(true);
  };

  const openWizard = () => {
    setWizardYearId(years.find((y) => y.isCurrent)?.id || years[0]?.id || '');
    setWizardProgramId('');
    setWizardBatchId('');
    setWizardClassId('');
    setWizardSemesterId('');
    setWizardOpen(true);
  };

  const openWeeklyGridPopup = () => {
    if (!wizardClassId || !wizardBatchId || !wizardSemesterId) return;
    setClassId(wizardClassId);
    setWizardOpen(false);
    setWeeklyGridOpen(true);
  };

  const subjectOptions = [
    ...subjects.map((subject) => ({ value: subject.id, label: `${subject.code} · ${subject.name}` })),
    ...courses
      .filter((course) => !subjectCodes.has(course.code))
      .filter((course) => !formClass?.batchId || !course.batchId || course.batchId === formClass.batchId)
      .map((course) => ({ value: `course:${course.id}`, label: `${course.code} · ${course.name}` })),
  ];

  const occupiedRoomMap = useMemo(() => {
    const map = new Map<string, AdminTimetableItem>();
    for (const item of items) {
      if (editingId && item.id === editingId) continue;
      if (item.dayOfWeek !== form.dayOfWeek) continue;
      const itemStart = item.startTime.slice(0, 5);
      const itemEnd = item.endTime.slice(0, 5);
      const overlaps = form.startTime < itemEnd && form.endTime > itemStart;
      if (overlaps && item.roomId) {
        map.set(item.roomId, item);
      }
    }
    return map;
  }, [items, editingId, form.dayOfWeek, form.startTime, form.endTime]);

  const roomOptions = useMemo(() => {
    return rooms
      .filter((r) => r.isActive !== false)
      .map((r) => {
        const conflict = occupiedRoomMap.get(r.id);
        const roomLabel = `${r.building?.code ? `${r.building.code}-` : ''}${r.roomNumber} · ${r.name} (Cap ${r.capacity})`;
        return {
          value: r.id,
          label: conflict
            ? `${roomLabel} — Booked (${conflict.class?.name || 'Class'}${conflict.batch?.name ? ` · ${conflict.batch.name}` : ''})`
            : roomLabel,
          disabled: Boolean(conflict),
        };
      });
  }, [rooms, occupiedRoomMap]);

  const openEditor = (
    slot?: AdminTimetableItem,
    day?: string,
    start?: string,
    end?: string,
    context?: { classId?: string; batchId?: string; semesterId?: string }
  ) => {
    setSaveError('');
    setEditingId(slot?.id || null);
    setForm(slot ? {
      classId: slot.classId,
      batchId: slot.batchId || context?.batchId || '',
      semesterId: slot.semesterId || context?.semesterId || '',
      subjectId: slot.subjectId,
      facultyId: slot.facultyId,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime.slice(0, 5),
      endTime: slot.endTime.slice(0, 5),
      roomId: slot.roomId || '',
      roomNumber: slot.roomNumber || '',
    } : {
      ...emptyForm,
      classId: context?.classId || classId,
      batchId: context?.batchId || selectedClass?.batchId || '',
      semesterId: context?.semesterId || '',
      dayOfWeek: day || 'MONDAY',
      startTime: start || '09:00',
      endTime: end || '10:00',
    });
    setEditorOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!form.classId || !form.subjectId || !form.facultyId || !DAYS.includes(form.dayOfWeek)) {
      setSaveError('Choose a class, subject, teacher and day.');
      return;
    }
    if (!form.startTime || !form.endTime || form.startTime >= form.endTime) {
      setSaveError('The end time must be later than the start time.');
      return;
    }
    if (form.roomId && occupiedRoomMap.has(form.roomId)) {
      setSaveError('Selected room is already booked for another class in this day and time slot.');
      return;
    }

    setBusy(true);
    setSaveError('');
    const { subjectId, roomId, roomNumber, batchId, semesterId, ...fields } = form;
    const payloadBase = {
      ...fields,
      batchId: batchId || undefined,
      semesterId: semesterId || undefined,
      roomId: roomId || null,
      roomNumber: roomId ? null : (roomNumber.trim() || null),
    };
    const payload = subjectId.startsWith('course:')
      ? { ...payloadBase, courseId: subjectId.slice('course:'.length) }
      : { ...payloadBase, subjectId };
    try {
      const result = editingId
        ? await adminApi.updateTimetable(editingId, payload)
        : await adminApi.createTimetable(payload);
      setItems((current) => [result.data, ...current.filter((item) => item.id !== result.data.id)]);
      if (result.data.subject && !subjects.some((subject) => subject.id === result.data.subject?.id)) {
        setSubjects((current) => [...current, result.data.subject!]);
      }
      setClassId(result.data.classId);
      setEditorOpen(false);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the weekly timetable slot.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: AdminTimetableItem) => {
    const ok = await confirm({
      title: 'Delete timetable slot',
      message: `Remove ${item.subject?.name || 'this session'} from the weekly timetable?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!ok) return;
    await adminApi.deleteTimetable(item.id);
    setItems((current) => current.filter((entry) => entry.id !== item.id));
  };

  return (
    <>
      <PageHeader
        title="Weekly Timetable"
        badge={`${groupedTimetables.length} timetables · ${items.length} sessions`}
        actions={canWrite ? <Button onClick={openWizard}>Create Batch Timetable</Button> : undefined}
      />
      {loadError && <Notice variant="error">{loadError} <Button size="sm" variant="secondary" onClick={() => void load()}>Retry</Button></Notice>}

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search program, batch, class, or semester..."
        filters={[
          {
            value: programFilter,
            onChange: (val) => {
              setProgramFilter(val);
              setBatchFilter('All');
              setClassFilter('All');
            },
            ariaLabel: 'Filter by program',
            minWidth: '180px',
            options: [
              { value: 'All', label: 'All Programs' },
              ...programs.map((p) => ({ value: p.id, label: `${p.code} · ${p.name}` })),
            ],
          },
          {
            value: batchFilter,
            onChange: (val) => {
              setBatchFilter(val);
              setClassFilter('All');
            },
            ariaLabel: 'Filter by batch',
            minWidth: '170px',
            options: [
              { value: 'All', label: 'All Batches' },
              ...batches
                .filter((b) => programFilter === 'All' || b.programId === programFilter)
                .map((b) => ({ value: b.id, label: b.name })),
            ],
          },
          {
            value: classFilter,
            onChange: setClassFilter,
            ariaLabel: 'Filter by class',
            minWidth: '170px',
            options: [
              { value: 'All', label: 'All Classes' },
              ...classes
                .filter((c) => batchFilter === 'All' || c.batchId === batchFilter)
                .map((c) => ({ value: c.id, label: `${c.name} · Sec ${c.section}` })),
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="880px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Program</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Batch</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Class</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Semester</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Sessions</TableHead>
                  <TableHead align="right" style={{ width: '150px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={6} message="Loading timetables..." />
                ) : groupedTimetables.length === 0 ? (
                  <TableEmptyState
                    colSpan={6}
                    title="No timetables created yet"
                    description="Click 'Create Batch Timetable' to set up a weekly timetable."
                  />
                ) : (
                  groupedTimetables.map((group) => (
                    <TableRow key={group.key}>
                      <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                        <span className="block truncate text-xs font-semibold text-zinc-900 dark:text-white">
                          {group.programLabel}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="block truncate text-xs font-medium text-zinc-800 dark:text-zinc-200">
                            {group.batchName}
                          </span>
                          <span className="block truncate text-[11px] text-zinc-500">
                            {group.yearName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                        <span className="block truncate text-xs text-zinc-700 dark:text-zinc-300">
                          {group.classLabel}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{group.semesterLabel}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{group.sessionCount} slots</Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '150px', padding: '12px 16px' }}>
                        <Button size="sm" variant="secondary" onClick={() => openGroupGrid(group)}>
                          {canWrite ? 'Open Grid' : 'View Grid'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Select Batch, Class & Semester"
        maxWidth="520px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
            <Button variant="secondary" onClick={() => setWizardOpen(false)}>Cancel</Button>
            <Button
              disabled={!wizardYearId || !wizardProgramId || !wizardBatchId || !wizardClassId || !wizardSemesterId}
              onClick={openWeeklyGridPopup}
            >
              Open Weekly Timetable
            </Button>
          </div>
        }
      >
        <FormStack>
          <FormField label="Academic Year" required>
            <Select
              value={wizardYearId}
              onChange={(event) => {
                setWizardYearId(event.target.value);
                setWizardProgramId('');
                setWizardBatchId('');
                setWizardClassId('');
                setWizardSemesterId('');
              }}
              placeholder="Select academic year"
              options={years.map((y) => ({ value: y.id, label: y.isCurrent ? `${y.name} (Current)` : y.name }))}
            />
          </FormField>
          <FormField label="Program" required helperText={wizardYearId && wizardPrograms.length === 0 ? 'No programs have batches in this academic year.' : undefined}>
            <Select
              value={wizardProgramId}
              disabled={!wizardYearId}
              onChange={(event) => {
                setWizardProgramId(event.target.value);
                setWizardBatchId('');
                setWizardClassId('');
                setWizardSemesterId('');
              }}
              placeholder="Select program"
              options={wizardPrograms.map((p) => ({ value: p.id, label: `${p.code} · ${p.name}` }))}
            />
          </FormField>
          <FormField label="Batch" required helperText={wizardProgramId && wizardBatches.length === 0 ? 'No batches found for this program and year.' : undefined}>
            <Select
              value={wizardBatchId}
              disabled={!wizardProgramId}
              onChange={(event) => {
                setWizardBatchId(event.target.value);
                setWizardClassId('');
                setWizardSemesterId('');
              }}
              placeholder="Select batch"
              options={wizardBatches.map((b) => ({ value: b.id, label: b.name }))}
            />
          </FormField>
          <FormField label="Class" required helperText={wizardBatchId && wizardClasses.length === 0 ? 'No classes found for this batch.' : undefined}>
            <Select
              value={wizardClassId}
              disabled={!wizardBatchId}
              onChange={(event) => setWizardClassId(event.target.value)}
              placeholder="Select class"
              options={wizardClasses.map((c) => ({ value: c.id, label: `${c.name} · Sec ${c.section}` }))}
            />
          </FormField>
          <FormField label="Semester" required helperText={wizardBatchId && wizardSemesters.length === 0 ? 'No semesters found for this batch.' : undefined}>
            <Select
              value={wizardSemesterId}
              disabled={!wizardBatchId}
              onChange={(event) => setWizardSemesterId(event.target.value)}
              placeholder="Select semester"
              options={wizardSemesters.map((s) => ({ value: s.id, label: s.name }))}
            />
          </FormField>
        </FormStack>
      </Modal>

      <Modal
        isOpen={weeklyGridOpen}
        onClose={() => setWeeklyGridOpen(false)}
        title={`${wizardProgram?.code || 'Program'} · ${wizardBatch?.name || 'Batch'} · ${wizardClass ? `${wizardClass.name} (Sec ${wizardClass.section})` : 'Class'} · ${wizardSemester?.name || 'Semester'}`}
        maxWidth="1120px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', width: '100%', boxSizing: 'border-box' }}>
            <span className="text-xs text-zinc-500">
              {wizardYear?.name} · Click any cell to add or edit a session.
            </span>
            <Button variant="secondary" onClick={() => setWeeklyGridOpen(false)}>Close</Button>
          </div>
        }
      >
        <TableContainer>
          <Table minWidth="980px">
            <TableHeader>
              <TableRow isHeader>
                <TableHead style={{ width: '64px', textAlign: 'center' }}>Day</TableHead>
                {PERIODS.map((period) => (
                  <TableHead key={`modal-${period.start}`} style={{ minWidth: '100px', textAlign: 'center' }}>
                    <div>{period.label}</div>
                    <div className="text-[10px] font-normal text-zinc-500">{period.timeLabel}</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {WEEK_DAYS.map((day) => (
                <TableRow key={`modal-${day.key}`}>
                  <TableCell style={{ width: '64px', textAlign: 'center' }} className="font-semibold">{day.label}</TableCell>
                  {PERIODS.map((period) => {
                    const slot = wizardGridItems.find(
                      (item) => item.dayOfWeek === day.key && item.startTime.slice(0, 5) === period.start
                    );
                    return (
                      <TableCell
                        key={`modal-${day.key}-${period.start}`}
                        onClick={canWrite ? () => openEditor(slot, day.key, period.start, period.end, {
                          classId: wizardClassId,
                          batchId: wizardBatchId,
                          semesterId: wizardSemesterId,
                        }) : undefined}
                        className="cursor-pointer border border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                        style={{ minWidth: '100px', height: '76px', padding: '6px', verticalAlign: 'top' }}
                      >
                        {slot ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', height: '100%', minWidth: 0 }}>
                            <span className="truncate text-[10px] font-bold">{slot.subject?.code || slot.subject?.name}</span>
                            <span className="truncate text-[10px]">{slot.faculty?.user?.firstName} {slot.faculty?.user?.lastName}</span>
                            <span className="truncate text-[9px] text-zinc-500">
                              {slot.room
                                ? `${slot.room.building?.code ? `${slot.room.building.code}-` : ''}${slot.room.roomNumber}`
                                : (slot.roomNumber || 'Room TBA')}
                            </span>
                            {canWrite && (
                              <button
                                type="button"
                                className="mt-auto self-end text-[9px] text-red-600"
                                onClick={(event) => { event.stopPropagation(); void remove(slot); }}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="pt-4 text-center text-xs text-zinc-400">{canWrite ? '+' : '—'}</div>
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Modal>

      <Modal
        isOpen={editorOpen}
        onClose={() => !busy && setEditorOpen(false)}
        title={editingId ? 'Edit weekly session' : 'Add weekly session'}
        maxWidth="560px"
        footer={
          <FormStack style={{ gap: '8px' }}>
            {saveError && <Notice variant="error">{saveError}</Notice>}
            <ModalFooter
              formId="weekly-timetable-form"
              onCancel={() => setEditorOpen(false)}
              submitLabel="Save weekly session"
              isSubmitting={busy}
            />
          </FormStack>
        }
      >
        <form id="weekly-timetable-form" onSubmit={save}>
          <FormStack>
            <FormField label="Class" required>
              <Select value={form.classId} onChange={(event) => setForm({ ...form, classId: event.target.value, subjectId: '' })} options={classes.map((item) => ({ value: item.id, label: `${item.name} · ${item.batch?.name || 'Batch'}` }))} />
            </FormField>
            <FormField label="Subject or course" required>
              <Select
                value={form.subjectId}
                onChange={(event) => {
                  const nextSubjectId = event.target.value;
                  const nextDeptId = nextSubjectId.startsWith('course:')
                    ? courses.find((c) => c.id === nextSubjectId.slice('course:'.length))?.departmentId
                    : subjects.find((s) => s.id === nextSubjectId)?.departmentId;
                  const currentTeacher = teachers.find((t) => t.id === form.facultyId);
                  const keepTeacher = !nextDeptId || currentTeacher?.departmentId === nextDeptId;
                  setForm({
                    ...form,
                    subjectId: nextSubjectId,
                    facultyId: keepTeacher ? form.facultyId : '',
                  });
                }}
                placeholder="Select subject or course"
                options={subjectOptions}
              />
            </FormField>
            {(() => {
              const selectedDeptId = form.subjectId.startsWith('course:')
                ? courses.find((c) => c.id === form.subjectId.slice('course:'.length))?.departmentId
                : subjects.find((s) => s.id === form.subjectId)?.departmentId;
              const deptTeachers = selectedDeptId
                ? teachers.filter((t) => t.departmentId === selectedDeptId)
                : teachers;
              return (
                <FormField
                  label="Teacher"
                  required
                  helperText={
                    selectedDeptId
                      ? (deptTeachers.length > 0
                        ? 'Showing teachers from the selected course department.'
                        : 'No faculty members found in the selected course department.')
                      : 'Select a subject or course first to filter teachers by department.'
                  }
                >
                  <Select
                    value={form.facultyId}
                    onChange={(event) => setForm({ ...form, facultyId: event.target.value })}
                    placeholder="Select teacher"
                    options={deptTeachers.map((teacher) => ({
                      value: teacher.id,
                      label: `${teacher.user?.firstName || ''} ${teacher.user?.lastName || ''} · ${teacher.designation}`,
                    }))}
                  />
                </FormField>
              );
            })()}
            <FormField
              label="Room"
              helperText={`Showing room availability for ${form.dayOfWeek} ${form.startTime}–${form.endTime}. Booked rooms are disabled.`}
            >
              <Select
                value={form.roomId}
                onChange={(event) => setForm({ ...form, roomId: event.target.value })}
                placeholder="Select available room"
                options={roomOptions}
              />
            </FormField>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
