import { useState, type FormEvent } from 'react';
import { FormField, FormGrid, FormStack, Modal, ModalFooter, Notice, Select } from '@/components/common';
import {
  adminApi, type AdminAcademicYearItem, type AdminBatchItem, type AdminClassItem,
  type AdminEnrollment, type AdminProgramItem, type AdminStudentItem, type EnrollmentStatus,
} from '@/pages/admin/api';

interface EnrollmentModalProps {
  student: AdminStudentItem;
  enrollment?: AdminEnrollment;
  programs: AdminProgramItem[];
  years: AdminAcademicYearItem[];
  batches: AdminBatchItem[];
  classes: AdminClassItem[];
  onClose: () => void;
  onSaved: () => void;
}

const statuses = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'SUSPENDED', label: 'Suspended' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'DROPPED', label: 'Dropped' },
];

export default function EnrollmentModal({
  student, enrollment, programs, years, batches, classes, onClose, onSaved,
}: EnrollmentModalProps) {
  const [programId, setProgramId] = useState(enrollment?.programId ?? '');
  const [yearId, setYearId] = useState(enrollment?.academicYearId ?? years.find(y => y.isCurrent)?.id ?? years[0]?.id ?? '');
  const [batchId, setBatchId] = useState(enrollment?.batchId ?? '');
  const [classId, setClassId] = useState(enrollment?.classId ?? '');
  const [status, setStatus] = useState<EnrollmentStatus>(enrollment?.status ?? 'ACTIVE');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const availableBatches = batches.filter(b => b.programId === programId && b.academicYearId === yearId);
  const availableClasses = classes.filter(c => c.batchId === batchId);
  const duplicate = !enrollment && student.enrollments.some(
    row => row.programId === programId && row.academicYearId === yearId
  );
  const otherActive = student.enrollments.some(row => row.id !== enrollment?.id && row.status === 'ACTIVE');
  const conflict = duplicate
    ? 'This program and year already have an enrollment. Open that record to edit it.'
    : otherActive && status === 'ACTIVE'
      ? 'Change the current active enrollment’s status before activating another.'
      : '';
  const disabled = !programId || !yearId || !!conflict;

  function changeBatch(id: string) {
    setBatchId(id);
    setClassId('');
    setError('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (disabled || saving) return;
    setSaving(true);
    setError('');
    const placement = { batchId: batchId || null, classId: classId || null, status };
    try {
      if (enrollment) {
        await adminApi.updateEnrollment(enrollment.id, placement);
      } else {
        await adminApi.createEnrollment({ studentId: student.id, programId, academicYearId: yearId, ...placement });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save enrollment.');
      setSaving(false);
    }
  }

  const close = () => { if (!saving) onClose(); };
  return (
    <Modal
      isOpen
      onClose={close}
      title={enrollment ? 'Edit enrollment' : 'Enroll student'}
      description={student.name + ' · ' + student.studentCode}
      footer={
        <ModalFooter formId="enrollment-form" onCancel={close} isSubmitting={saving}
          submitDisabled={disabled} submitLabel={enrollment ? 'Save changes' : 'Enroll student'} />
      }
    >
      <form id="enrollment-form" onSubmit={save}>
        <FormStack>
          {(!programs.length || !years.length) && (
            <Notice variant="error">Create a program and an academic year before enrolling students.</Notice>
          )}
          <FormField label="Program" required>
            <Select aria-label="Program" required disabled={!!enrollment || saving}
              placeholder="Select program" value={programId}
              onChange={e => { setProgramId(e.target.value); changeBatch(''); }}
              options={programs.map(p => ({ value: p.id, label: p.name + ' (' + p.code + ')' }))} />
          </FormField>
          <FormGrid>
            <FormField label="Academic year" required>
              <Select aria-label="Academic year" required disabled={!!enrollment || saving}
                placeholder="Select year" value={yearId}
                onChange={e => { setYearId(e.target.value); changeBatch(''); }}
                options={years.map(y => ({ value: y.id, label: y.name }))} />
            </FormField>
            <FormField label="Status" required>
              <Select aria-label="Status" value={status} disabled={saving} options={statuses}
                onChange={e => { setStatus(e.target.value as EnrollmentStatus); setError(''); }} />
            </FormField>
          </FormGrid>
          <FormField label="Batch" helperText={programId && yearId && !availableBatches.length
            ? 'No matching batches. You can assign one later.' : undefined}>
            <Select aria-label="Batch" value={batchId} placeholder="Unassigned"
              disabled={saving || !availableBatches.length} onChange={e => changeBatch(e.target.value)}
              options={availableBatches.map(b => ({ value: b.id, label: b.name }))} />
          </FormField>
          <FormField label="Class" helperText={batchId && !availableClasses.length
            ? 'This batch has no classes yet.' : undefined}>
            <Select aria-label="Class" value={classId} placeholder={batchId ? 'Unassigned' : 'Choose a batch first'}
              disabled={saving || !availableClasses.length}
              onChange={e => { setClassId(e.target.value); setError(''); }}
              options={availableClasses.map(c => ({ value: c.id, label: c.name + ' · Sec ' + c.section }))} />
          </FormField>
          {(conflict || error) && <Notice variant="error">{conflict || error}</Notice>}
        </FormStack>
      </form>
    </Modal>
  );
}
