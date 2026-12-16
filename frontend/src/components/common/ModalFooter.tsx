import { Button } from './Button';

export interface ModalFooterProps {
  onCancel: () => void;
  submitLabel: string;
  submittingLabel?: string;
  isSubmitting?: boolean;
  submitDisabled?: boolean;
  /** Associates the submit button with a form rendered elsewhere in the modal. */
  formId?: string;
  cancelLabel?: string;
  submitVariant?: 'primary' | 'danger' | 'success' | 'warning';
}

/**
 * Standard modal action bar: Cancel on the left of the primary submit action.
 */
export function ModalFooter({
  onCancel,
  submitLabel,
  submittingLabel = 'Saving...',
  isSubmitting = false,
  submitDisabled = false,
  formId,
  cancelLabel = 'Cancel',
  submitVariant = 'primary',
}: ModalFooterProps) {
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: '8px',
        boxSizing: 'border-box',
      }}
    >
      <Button variant="secondary" size="md" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        form={formId}
        variant={submitVariant}
        size="md"
        disabled={isSubmitting || submitDisabled}
      >
        {isSubmitting ? submittingLabel : submitLabel}
      </Button>
    </div>
  );
}

export default ModalFooter;
