import React, { useState } from 'react';
import { authApi } from '@/pages/auth/api/authApi';
import { FormField } from './FormField';
import { Input } from './Input';
import { Modal } from './Modal';
import { ModalFooter } from './ModalFooter';

export interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({ isOpen, onClose }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetAndClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setSuccess('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err?.message || 'Failed to update password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Change Password"
      description="Update your account password."
      maxWidth="440px"
    >
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {error && (
          <div
            className="rounded border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-xs"
            style={{ padding: '8px 12px', boxSizing: 'border-box' }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            className="rounded border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs"
            style={{ padding: '8px 12px', boxSizing: 'border-box' }}
          >
            {success}
          </div>
        )}

        <FormField label="Current Password" required>
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            required
          />
        </FormField>

        <FormField label="New Password" required>
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters"
            required
          />
        </FormField>

        <FormField label="Confirm New Password" required>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            required
          />
        </FormField>

        <ModalFooter
          onCancel={resetAndClose}
          cancelLabel="Close"
          submitLabel={isSubmitting ? 'Updating...' : 'Update Password'}
          isSubmitting={isSubmitting}
        />
      </form>
    </Modal>
  );
}
