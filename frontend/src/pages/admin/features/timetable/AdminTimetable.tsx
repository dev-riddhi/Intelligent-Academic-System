import { useEffect, useState } from 'react';
import { Plus, CalendarDays } from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableEmptyState,
  TableHead,
  TableHeader,
  TableRow,
  Modal,
  ModalFooter,
  ListToolbar,
  FormField,
  FormGrid,
  FormStack,
  Input,
  Select,
  RowActions,
} from '@/components/common';
import {
  adminApi,
  type AdminBatchItem,
  type AdminSemesterItem,
  type AdminTimetableItem,
  type AdminAcademicYearItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const WEEK_DAYS = [
  { key: 'MONDAY', label: 'MON' },
  { key: 'TUESDAY', label: 'TUE' },
  { key: 'WEDNESDAY', label: 'WED' },
  { key: 'THURSDAY', label: 'THU' },
  { key: 'FRIDAY', label: 'FRI' },
  { key: 'SATURDAY', label: 'SAT' },
];
const PERIODS = [
  { label: '1st', timeLabel: '8:00 - 9:00', start: '08:00', end: '09:00' },
  { label: '2nd', timeLabel: '9:00 - 10:00', start: '09:00', end: '10:00' },
  { label: '3rd', timeLabel: '10:00 - 11:00', start: '10:00', end: '11:00' },
  { label: '4th', timeLabel: '11:00 - 12:00', start: '11:00', end: '12:00' },
  { label: '5th', timeLabel: '12:00 - 1:00', start: '12:00', end: '13:00' },
  { label: '6th', timeLabel: '1:00 - 2:00', start: '13:00', end: '14:00' },
  { label: '7th', timeLabel: '2:00 - 3:00', start: '14:00', end: '15:00' },
  { label: '8th', timeLabel: '3:00 - 4:00', start: '15:00', end: '16:00' },
  { label: '9th', timeLabel: '4:00 - 5:00', start: '16:00', end: '17:00' },
  { label: '10th', timeLabel: '5:00 - 6:00', start: '17:00', end: '18:00' },
  { label: '11th', timeLabel: '6:00 - 7:00', start: '18:00', end: '19:00' },
];
const emptyForm = {
  batchId: '',
  semesterId: '',
  subjectId: '',
  facultyId: '',
  dayOfWeek: 'MONDAY',
  startTime: '09:00',
  endTime: '10:00',
  roomNumber: '',
};

export default function AdminTimetable() {
  const { alert, confirm } = useDialog();
  const [items, setItems] = useState<AdminTimetableItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [teachers, setTeachers] = useState<
    Array<{ id: string; designation: string; user?: { firstName: string; lastName: string } }>
  >([]);
  const [form, setForm] = useState(emptyForm);
  const [filterBatch, setFilterBatch] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Two-step weekly calendar modals
  const [isBatchSelectOpen, setIsBatchSelectOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calBatchId, setCalBatchId] = useState('');
  const [calYearId, setCalYearId] = useState('');
  const [calSemesterId, setCalSemesterId] = useState('');

  const load = async () => {
    const [t, b, y, s, f, u] = await Promise.all([
      adminApi.getTimetables(),
      adminApi.getBatches(),
      adminApi.getYears(),
      adminApi.getSemesters(),
      adminApi.getTimetableSubjects(),
      adminApi.getTimetableTeachers(),
    ]);
    setItems(t.data || []);
    setBatches(b.data || []);
    setYears(y.data || []);
    setSemesters(s.data || []);
    setSubjects(f.data || []);
    setTeachers(u.data || []);
    if ((b.data || []).length > 0 && !calBatchId) {
      const firstBatch = b.data![0];
      setCalBatchId(firstBatch.id);
      setCalYearId(firstBatch.academicYearId || y.data?.[0]?.id || '');
    }
  };

  useEffect(() => {
    load().catch((e) => console.error('Failed to load timetable:', e));
  }, []);

  const startEdit = (item?: AdminTimetableItem) => {
    setEditing(item?.id || null);
    setForm(
      item
        ? {
            batchId: item.batchId,
            semesterId: item.semesterId,
            subjectId: item.subjectId,
            facultyId: item.facultyId,
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime.slice(0, 5),
            endTime: item.endTime.slice(0, 5),
            roomNumber: item.roomNumber || '',
          }
        : { ...emptyForm, batchId: batches[0]?.id || '' }
    );
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, roomNumber: form.roomNumber || null };
    try {
      if (editing) {
        await adminApi.updateTimetable(editing, payload);
      } else {
        await adminApi.createTimetable(payload);
      }
      setOpen(false);
      await load();
    } catch (e: any) {
      await alert({
        title: 'Save failed',
        message: e?.message || 'Could not save timetable entry.',
        variant: 'danger',
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: AdminTimetableItem) => {
    if (
      await confirm({
        title: 'Delete timetable entry',
        message: 'Remove this scheduled session?',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        variant: 'danger',
      })
    ) {
      await adminApi.deleteTimetable(item.id);
      await load();
    }
  };

  const visibleItems = items.filter((i) => !filterBatch || i.batchId === filterBatch);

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
        title="Timetable"
        badge={`${items.length} sessions`}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button
              variant="secondary"
              leftIcon={<CalendarDays size={14} />}
              onClick={() => setIsBatchSelectOpen(true)}
            >
              Weekly Calendar
            </Button>
            <Button variant="primary" leftIcon={<Plus size={14} />} onClick={() => startEdit()}>
              Add Session
            </Button>
          </div>
        }
      />

      <ListToolbar
        filters={[
          {
            value: filterBatch,
            onChange: setFilterBatch,
            ariaLabel: 'Filter by batch',
            minWidth: '260px',
            options: [
              { value: '', label: 'All batches' },
              ...batches.map((b) => ({ value: b.id, label: b.name })),
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '130px' }}>Day & Time</TableHead>
                  <TableHead style={{ minWidth: '180px' }}>Batch / Semester</TableHead>
                  <TableHead style={{ minWidth: '180px' }}>Subject</TableHead>
                  <TableHead style={{ minWidth: '180px' }}>Teacher</TableHead>
                  <TableHead style={{ width: '100px' }}>Room</TableHead>
                  <TableHead align="right" style={{ width: '100px' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleItems.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No timetable sessions" />
                ) : (
                  visibleItems.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell style={{ width: '130px' }}>
                        {i.dayOfWeek.slice(0, 3)} {i.startTime.slice(0, 5)}–{i.endTime.slice(0, 5)}
                      </TableCell>
                      <TableCell style={{ minWidth: '180px' }}>
                        {i.batch?.name} · {i.semester?.name}
                      </TableCell>
                      <TableCell style={{ minWidth: '180px' }}>
                        {i.subject?.code} {i.subject?.name}
                      </TableCell>
                      <TableCell style={{ minWidth: '180px' }}>
                        {i.faculty?.user?.firstName} {i.faculty?.user?.lastName}
                      </TableCell>
                      <TableCell style={{ width: '100px' }}>{i.roomNumber || 'TBA'}</TableCell>
                      <TableCell align="right" style={{ width: '100px' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <RowActions
                            editTitle="Edit session"
                            deleteTitle="Delete session"
                            onEdit={() => startEdit(i)}
                            onDelete={() => remove(i)}
                          />
                        </div>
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
        isOpen={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Session' : 'Add Session'}
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="timetable-form"
            onCancel={() => setOpen(false)}
            submitLabel="Save Session"
            submittingLabel="Saving…"
            isSubmitting={busy}
          />
        }
      >
        <form id="timetable-form" onSubmit={submit}>
          <FormStack>
            <FormGrid columns={1}>
              <FormField label="Batch" required>
                <Select
                  required
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value, semesterId: '' })}
                  options={batches.map((x) => ({ value: x.id, label: x.name }))}
                />
              </FormField>

              <FormField label="Semester" required>
                <Select
                  required
                  value={form.semesterId}
                  onChange={(e) => setForm({ ...form, semesterId: e.target.value })}
                  options={semesters
                    .filter((s) => !s.batchId || s.batchId === form.batchId)
                    .map((x) => ({ value: x.id, label: `${x.name} (${x.number})` }))}
                />
              </FormField>

              <FormField label="Subject" required>
                <Select
                  required
                  value={form.subjectId}
                  onChange={(e) => setForm({ ...form, subjectId: e.target.value })}
                  options={subjects.map((x) => ({
                    value: x.id,
                    label: `${x.code} · ${x.name}`,
                  }))}
                />
              </FormField>

              <FormField label="Teacher" required>
                <Select
                  required
                  value={form.facultyId}
                  onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
                  options={teachers.map((x) => ({
                    value: x.id,
                    label: `${x.user?.firstName || ''} ${x.user?.lastName || ''} · ${x.designation}`,
                  }))}
                />
              </FormField>

              <FormField label="Day" required>
                <Select
                  required
                  value={form.dayOfWeek}
                  onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
                  options={DAYS.map((x) => ({ value: x, label: x }))}
                />
              </FormField>
            </FormGrid>

            <FormGrid>
              <FormField label="Start" required>
                <Input
                  required
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                />
              </FormField>

              <FormField label="End" required>
                <Input
                  required
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                />
              </FormField>
            </FormGrid>

            <FormField label="Room">
              <Input
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
              />
            </FormField>
          </FormStack>
        </form>
      </Modal>

      {/* Popup 1: Select Batch & Academic Year */}
      <Modal
        isOpen={isBatchSelectOpen}
        onClose={() => setIsBatchSelectOpen(false)}
        title="Select Batch & Academic Year"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', width: '100%' }}>
            <Button variant="secondary" size="md" onClick={() => setIsBatchSelectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                if (!calBatchId) return;
                setIsBatchSelectOpen(false);
                setIsCalendarOpen(true);
              }}
            >
              Open Weekly Calendar
            </Button>
          </div>
        }
      >
        <FormStack>
          <FormField label="Batch" required>
            <Select
              value={calBatchId}
              onChange={(e) => {
                const bId = e.target.value;
                setCalBatchId(bId);
                const found = batches.find((b) => b.id === bId);
                if (found?.academicYearId) {
                  setCalYearId(found.academicYearId);
                }
                setCalSemesterId('');
              }}
              options={batches.map((b) => ({
                value: b.id,
                label: `${b.name}${b.program?.code ? ` (${b.program.code})` : ''}`,
              }))}
            />
          </FormField>

          <FormField label="Academic Year" required>
            <Select
              value={calYearId}
              onChange={(e) => setCalYearId(e.target.value)}
              options={years.map((y) => ({
                value: y.id,
                label: y.name,
              }))}
            />
          </FormField>

          <FormField label="Semester (Optional filter)">
            <Select
              value={calSemesterId}
              onChange={(e) => setCalSemesterId(e.target.value)}
              options={[
                { value: '', label: 'All Semesters' },
                ...semesters
                  .filter((s) => !calBatchId || s.batchId === calBatchId)
                  .map((s) => ({
                    value: s.id,
                    label: `${s.name} (Sem ${s.number})`,
                  })),
              ]}
            />
          </FormField>
        </FormStack>
      </Modal>

      {/* Popup 2: Weekly Calendar Style Timetable */}
      <Modal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        title="Weekly Timetable Calendar"
      >
        {(() => {
          const selectedBatch = batches.find((b) => b.id === calBatchId);
          const selectedYear = years.find((y) => y.id === calYearId);
          const selectedSem = semesters.find((s) => s.id === calSemesterId);
          const calItems = items.filter(
            (i) =>
              i.batchId === calBatchId &&
              (!calSemesterId || i.semesterId === calSemesterId)
          );

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
              <div
                className="border border-zinc-200 dark:border-zinc-800 rounded-md bg-zinc-50 dark:bg-zinc-900 text-center"
                style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '2px', boxSizing: 'border-box' }}
              >
                <div className="text-xs font-bold text-zinc-900 dark:text-white">
                  {selectedBatch?.program?.name || 'Program'} — {selectedBatch?.name || 'Batch'}
                </div>
                <div className="text-[11px] text-zinc-500">
                  Academic Year: {selectedYear?.name || '—'} • {selectedSem ? selectedSem.name : 'All Semesters'} (Click any cell to assign/edit)
                </div>
              </div>

              <div style={{ width: '100%', overflowX: 'auto', border: '1px solid rgba(161,161,170,0.3)', borderRadius: '6px' }}>
                <table style={{ width: '100%', minWidth: '1050px', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                  <thead>
                    <tr className="bg-zinc-100 dark:bg-zinc-900">
                      <th
                        className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                        style={{ width: '64px', padding: '8px 4px', textAlign: 'center' }}
                      >
                        Days
                      </th>
                      {PERIODS.map((p) => (
                        <th
                          key={p.label}
                          className="text-[10px] font-semibold text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800"
                          style={{ padding: '6px 4px', textAlign: 'center' }}
                        >
                          <div>{p.label}</div>
                          <div className="text-[9px] text-zinc-500 font-normal">{p.timeLabel}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {WEEK_DAYS.map((d) => (
                      <tr key={d.key}>
                        <td
                          className="text-[11px] font-bold text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800"
                          style={{ padding: '10px 4px', textAlign: 'center' }}
                        >
                          {d.label}
                        </td>
                        {PERIODS.map((p) => {
                          const slot = calItems.find(
                            (item) =>
                              item.dayOfWeek === d.key &&
                              item.startTime.slice(0, 5) === p.start
                          );
                          return (
                            <td
                              key={`${d.key}-${p.start}`}
                              onClick={() => {
                                if (slot) {
                                  startEdit(slot);
                                } else {
                                  setEditing(null);
                                  setForm({
                                    ...emptyForm,
                                    batchId: calBatchId,
                                    semesterId:
                                      calSemesterId ||
                                      semesters.find((s) => s.batchId === calBatchId)?.id ||
                                      '',
                                    dayOfWeek: d.key,
                                    startTime: p.start,
                                    endTime: p.end,
                                  });
                                  setOpen(true);
                                }
                              }}
                              className="border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/60 cursor-pointer transition-colors"
                              style={{ padding: '6px', verticalAlign: 'top', height: '64px' }}
                            >
                              {slot ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                                  <span className="text-[10px] font-bold text-zinc-900 dark:text-white truncate block">
                                    {slot.subject?.code || slot.subject?.name || 'Subject'}
                                  </span>
                                  <span className="text-[9px] text-zinc-600 dark:text-zinc-300 truncate block">
                                    {slot.subject?.name || ''}
                                  </span>
                                  <span className="text-[9px] text-zinc-500 truncate block">
                                    {slot.faculty?.user
                                      ? `${slot.faculty.user.firstName} ${slot.faculty.user.lastName}`
                                      : ''}
                                  </span>
                                  {slot.roomNumber && (
                                    <span className="text-[9px] font-medium text-zinc-500 truncate block">
                                      Room: {slot.roomNumber}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div className="text-[9px] text-zinc-400 text-center" style={{ paddingTop: '14px' }}>
                                  +
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
