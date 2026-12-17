import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  FormField,
  FormGrid,
  FormStack,
  Input,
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
  type AdminClassItem,
  type AdminCourseItem,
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
  subjectId: '',
  facultyId: '',
  dayOfWeek: 'MONDAY',
  startTime: '09:00',
  endTime: '10:00',
  roomNumber: '',
};

export default function AdminTimetable() {
  const { confirm } = useDialog();
  const [items, setItems] = useState<AdminTimetableItem[]>([]);
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [courses, setCourses] = useState<AdminCourseItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [teachers, setTeachers] = useState<
    Array<{ id: string; designation: string; user?: { firstName: string; lastName: string } }>
  >([]);
  const [classId, setClassId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');

  const load = async () => {
    setLoading(true);
    setLoadError('');
    const [classResult, timetableResult, subjectResult, teacherResult, courseResult] = await Promise.allSettled([
      adminApi.getClasses(),
      adminApi.getTimetables(),
      adminApi.getTimetableSubjects(),
      adminApi.getTimetableTeachers(),
      adminApi.getCourses(),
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
  const classItems = items.filter((item) => item.classId === classId);
  const subjectCodes = useMemo(() => new Set(subjects.map((subject) => subject.code)), [subjects]);

  const subjectOptions = [
    ...subjects.map((subject) => ({ value: subject.id, label: `${subject.code} · ${subject.name}` })),
    ...courses
      .filter((course) => !subjectCodes.has(course.code))
      .filter((course) => !formClass?.batchId || !course.batchId || course.batchId === formClass.batchId)
      .map((course) => ({ value: `course:${course.id}`, label: `${course.code} · ${course.name}` })),
  ];

  const openEditor = (slot?: AdminTimetableItem, day?: string, start?: string, end?: string) => {
    setSaveError('');
    setEditingId(slot?.id || null);
    setForm(slot ? {
      classId: slot.classId,
      subjectId: slot.subjectId,
      facultyId: slot.facultyId,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime.slice(0, 5),
      endTime: slot.endTime.slice(0, 5),
      roomNumber: slot.roomNumber || '',
    } : {
      ...emptyForm,
      classId,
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

    setBusy(true);
    setSaveError('');
    const { subjectId, roomNumber, ...fields } = form;
    const payloadBase = { ...fields, roomNumber: roomNumber.trim() || null };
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
      <PageHeader title="Weekly Timetable" badge={`${classItems.length} weekly sessions`} />
      {loadError && <Notice variant="error">{loadError} <Button size="sm" variant="secondary" onClick={() => void load()}>Retry</Button></Notice>}

      <Card>
        <CardContent>
          <FormField label="Class" required helperText="Classes belong to a batch. Select a class to view or edit its weekly schedule.">
            <Select
              aria-label="Select class weekly timetable"
              value={classId}
              onChange={(event) => setClassId(event.target.value)}
              placeholder="Select class"
              options={classes.map((item) => ({
                value: item.id,
                label: `${item.name} · Sec ${item.section} · ${item.batch?.name || 'Batch'}`,
              }))}
            />
          </FormField>
          {selectedClass && (
            <p className="mt-2 text-xs text-zinc-500">
              {selectedClass.batch?.program?.name || 'Program'} · {selectedClass.batch?.name}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="1050px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '64px', textAlign: 'center' }}>Day</TableHead>
                  {PERIODS.map((period) => (
                    <TableHead key={period.start} style={{ minWidth: '104px', textAlign: 'center' }}>
                      <div>{period.label}</div><div className="text-[10px] font-normal text-zinc-500">{period.timeLabel}</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? <TableLoadingState colSpan={PERIODS.length + 1} message="Loading weekly timetable..." />
                  : !selectedClass ? <TableEmptyState colSpan={PERIODS.length + 1} title="No classes available" description="Create and assign a class to a batch first." />
                    : WEEK_DAYS.map((day) => (
                      <TableRow key={day.key}>
                        <TableCell style={{ width: '64px', textAlign: 'center' }} className="font-semibold">{day.label}</TableCell>
                        {PERIODS.map((period) => {
                          const slot = classItems.find((item) => item.dayOfWeek === day.key && item.startTime.slice(0, 5) === period.start);
                          return (
                            <TableCell
                              key={`${day.key}-${period.start}`}
                              onClick={() => openEditor(slot, day.key, period.start, period.end)}
                              className="cursor-pointer border border-zinc-200 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                              style={{ minWidth: '104px', height: '76px', padding: '6px', verticalAlign: 'top' }}
                            >
                              {slot ? (
                                <div className="flex h-full flex-col gap-1">
                                  <span className="truncate text-[10px] font-bold">{slot.subject?.code || slot.subject?.name}</span>
                                  <span className="truncate text-[10px]">{slot.faculty?.user?.firstName} {slot.faculty?.user?.lastName}</span>
                                  <span className="truncate text-[9px] text-zinc-500">{slot.roomNumber || 'Room TBA'}</span>
                                  <button type="button" className="mt-auto self-end text-[9px] text-red-600" onClick={(event) => { event.stopPropagation(); void remove(slot); }}>Remove</button>
                                </div>
                              ) : <div className="pt-4 text-center text-xs text-zinc-400">+</div>}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </TableContainer>
          {!loading && selectedClass && classItems.length === 0 && (
            <div className="p-3 text-center text-xs text-zinc-500">Select a time slot in the weekly grid to add a session.</div>
          )}
        </CardContent>
      </Card>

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
              <Select value={form.subjectId} onChange={(event) => setForm({ ...form, subjectId: event.target.value })} placeholder="Select subject or course" options={subjectOptions} />
            </FormField>
            <FormField label="Teacher" required>
              <Select value={form.facultyId} onChange={(event) => setForm({ ...form, facultyId: event.target.value })} placeholder="Select teacher" options={teachers.map((teacher) => ({ value: teacher.id, label: `${teacher.user?.firstName || ''} ${teacher.user?.lastName || ''} · ${teacher.designation}` }))} />
            </FormField>
            <FormGrid>
              <FormField label="Day" required>
                <Select value={form.dayOfWeek} onChange={(event) => setForm({ ...form, dayOfWeek: event.target.value })} options={WEEK_DAYS.map((day) => ({ value: day.key, label: day.label }))} />
              </FormField>
              <FormField label="Start" required><Input type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} /></FormField>
              <FormField label="End" required><Input type="time" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} /></FormField>
            </FormGrid>
            <FormField label="Room"><Input maxLength={50} value={form.roomNumber} onChange={(event) => setForm({ ...form, roomNumber: event.target.value })} /></FormField>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
