import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { adminApi } from '../api';

interface Props {
  userId: string;
  name: string;
  email: string;
  userType: string;
}

export function ResetPasswordButton({ userId, name, email, userType }: Props) {
  const { admin } = useStaffAccess();
  const { confirm, alert } = useDialog();
  const [busy, setBusy] = useState(false);
  if (!admin || !userId || !['student', 'employee'].includes(userType)) return null;

  async function reset() {
    if (busy) return;
    const approved = await confirm({
      title: 'Reset password?',
      message: `Reset the password for ${name} (${email}) to the ${userType === 'student' ? 'student' : 'staff'} default? This will sign them out on every device.`,
      confirmText: 'Reset password',
      variant: 'danger',
    });
    if (!approved) return;
    setBusy(true);
    try {
      await adminApi.resetPassword(userId);
      await alert({
        title: 'Password reset',
        message: `Ask ${name} to sign in with the default password and change it immediately.`,
      });
    } catch (error) {
      await alert({
        title: 'Password reset failed',
        message: error instanceof Error ? error.message : 'Please try again.',
        variant: 'danger',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="ghost" size="icon-sm" title="Reset password"
      aria-label={`Reset password for ${name}`} disabled={busy} isLoading={busy} onClick={reset}>
      <KeyRound size={14} />
    </Button>
  );
}
